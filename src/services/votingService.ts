import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  generateEventCode,
  generateSubId,
  sanitizeText,
  validateQuestionPayload,
  VALIDATION_LIMITS,
} from '../lib/validation';
import { EventDoc, OptionResult, QuestionDoc, VoteDoc, VotingStatus } from '../types/voting';

export function subscribeToOrganizerEvents(
  ownerId: string,
  onData: (events: EventDoc[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'events';
  const q = query(collection(db, path), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as EventDoc);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? 0;
        const tb = b.createdAt?.toMillis() ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToEvent(
  eventCode: string,
  onData: (event: EventDoc | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `events/${eventCode}`;
  return onSnapshot(
    doc(db, 'events', eventCode),
    (snapshot) => {
      onData(snapshot.exists() ? (snapshot.data() as EventDoc) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToQuestions(
  eventCode: string,
  onData: (questions: QuestionDoc[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `events/${eventCode}/questions`;
  const q = query(
    collection(db, 'events', eventCode, 'questions'),
    where('eventId', '==', eventCode)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<QuestionDoc, 'id'>),
      }));
      list.sort((a, b) => a.order - b.order);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToVotes(
  eventCode: string,
  onData: (votes: VoteDoc[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `events/${eventCode}/votes`;
  const q = query(collection(db, 'events', eventCode, 'votes'), where('eventId', '==', eventCode));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<VoteDoc, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function checkEventExists(eventCode: string): Promise<boolean> {
  const path = `events/${eventCode}`;
  try {
    const snap = await getDoc(doc(db, 'events', eventCode));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getVoteForVoter(
  eventCode: string,
  questionId: string,
  voterId: string
): Promise<VoteDoc | null> {
  const voteId = `${questionId}_${voterId}`;
  const path = `events/${eventCode}/votes/${voteId}`;
  try {
    const snap = await getDoc(doc(db, 'events', eventCode, 'votes', voteId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<VoteDoc, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createEventWithInitialQuestion(params: {
  ownerId: string;
  title: string;
  description: string;
  timerSeconds?: number;
  questionText?: string;
  options?: string[];
}): Promise<string> {
  const cleanTitle = sanitizeText(params.title, VALIDATION_LIMITS.TITLE_MAX);
  if (cleanTitle.length < VALIDATION_LIMITS.TITLE_MIN) {
    throw new Error('Event title is required.');
  }
  const cleanDesc = sanitizeText(params.description, VALIDATION_LIMITS.DESC_MAX);
  const safeTimer =
    typeof params.timerSeconds === 'number' && Number.isFinite(params.timerSeconds)
      ? Math.max(10, Math.min(3600, Math.round(params.timerSeconds)))
      : 120;

  // Pick a unique 6-char room code
  let code = generateEventCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const exists = await checkEventExists(code);
    if (!exists) break;
    code = generateEventCode();
  }

  const hasInitialQuestion =
    Boolean(params.questionText?.trim()) && (params.options?.filter((o) => o.trim()).length ?? 0) >= 2;
  const questionId = hasInitialQuestion ? generateSubId('q') : '';

  const eventPath = `events/${code}`;
  try {
    await setDoc(doc(db, 'events', code), {
      code,
      title: cleanTitle,
      description: cleanDesc,
      ownerId: params.ownerId,
      status: 'waiting' as VotingStatus,
      activeQuestionId: questionId,
      timerSeconds: safeTimer,
      votingOpenedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, eventPath);
  }

  if (hasInitialQuestion && params.questionText && params.options) {
    const validated = validateQuestionPayload(params.questionText, params.options);
    const optionIds = validated.labels.map((_, idx) => `opt-${idx + 1}-${generateSubId('o').slice(-6)}`);
    const questionPath = `events/${code}/questions/${questionId}`;
    try {
      await setDoc(doc(db, 'events', code, 'questions', questionId), {
        eventId: code,
        ownerId: params.ownerId,
        text: validated.text,
        order: 0,
        optionIds,
        optionLabels: validated.labels,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, questionPath);
    }
  }

  return code;
}

export async function updateEventMeta(
  eventCode: string,
  title: string,
  description: string
): Promise<void> {
  const cleanTitle = sanitizeText(title, VALIDATION_LIMITS.TITLE_MAX);
  if (cleanTitle.length < VALIDATION_LIMITS.TITLE_MIN) {
    throw new Error('Event title is required.');
  }
  const cleanDesc = sanitizeText(description, VALIDATION_LIMITS.DESC_MAX);
  const path = `events/${eventCode}`;
  try {
    await updateDoc(doc(db, 'events', eventCode), {
      title: cleanTitle,
      description: cleanDesc,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEventStatus(
  eventCode: string,
  status: VotingStatus,
  timerSeconds?: number
): Promise<void> {
  const path = `events/${eventCode}`;
  try {
    if (status === 'open') {
      const payload: Record<string, unknown> = {
        status,
        votingOpenedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (typeof timerSeconds === 'number' && Number.isFinite(timerSeconds)) {
        payload.timerSeconds = Math.max(10, Math.min(3600, Math.round(timerSeconds)));
      }
      await updateDoc(doc(db, 'events', eventCode), payload);
    } else {
      await updateDoc(doc(db, 'events', eventCode), {
        status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEventTimer(
  eventCode: string,
  timerSeconds: number
): Promise<void> {
  const safeTimer = Math.max(10, Math.min(3600, Math.round(timerSeconds)));
  const path = `events/${eventCode}`;
  try {
    await updateDoc(doc(db, 'events', eventCode), {
      timerSeconds: safeTimer,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setActiveQuestion(eventCode: string, questionId: string): Promise<void> {
  const path = `events/${eventCode}`;
  try {
    await updateDoc(doc(db, 'events', eventCode), {
      activeQuestionId: questionId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createQuestion(params: {
  eventCode: string;
  ownerId: string;
  text: string;
  order: number;
  options: string[];
  setAsActive?: boolean;
}): Promise<string> {
  const validated = validateQuestionPayload(params.text, params.options);
  const questionId = generateSubId('q');
  const optionIds = validated.labels.map((_, idx) => `opt-${idx + 1}-${generateSubId('o').slice(-6)}`);
  const path = `events/${params.eventCode}/questions/${questionId}`;

  try {
    await setDoc(doc(db, 'events', params.eventCode, 'questions', questionId), {
      eventId: params.eventCode,
      ownerId: params.ownerId,
      text: validated.text,
      order: params.order,
      optionIds,
      optionLabels: validated.labels,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  if (params.setAsActive) {
    await setActiveQuestion(params.eventCode, questionId);
  }

  return questionId;
}

export async function updateQuestion(params: {
  eventCode: string;
  questionId: string;
  text: string;
  order: number;
  existingOptionIds: string[];
  existingOptionLabels: string[];
  newLabels: string[];
}): Promise<void> {
  const validated = validateQuestionPayload(params.text, params.newLabels);
  // Preserve existing option IDs where label index matches so existing votes stay mapped cleanly
  const optionIds = validated.labels.map((_, idx) => {
    if (idx < params.existingOptionIds.length) {
      return params.existingOptionIds[idx];
    }
    return `opt-${idx + 1}-${generateSubId('o').slice(-6)}`;
  });

  const path = `events/${params.eventCode}/questions/${params.questionId}`;
  try {
    await updateDoc(doc(db, 'events', params.eventCode, 'questions', params.questionId), {
      text: validated.text,
      order: params.order,
      optionIds,
      optionLabels: validated.labels,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteQuestion(params: {
  eventCode: string;
  questionId: string;
  wasActive: boolean;
  nextActiveQuestionId: string;
}): Promise<void> {
  const path = `events/${params.eventCode}/questions/${params.questionId}`;
  try {
    // Delete votes associated with this question first
    const votesSnap = await getDocs(
      query(
        collection(db, 'events', params.eventCode, 'votes'),
        where('eventId', '==', params.eventCode)
      )
    );
    const batch = writeBatch(db);
    votesSnap.docs
      .filter((voteDoc) => (voteDoc.data() as { questionId?: string }).questionId === params.questionId)
      .forEach((voteDoc) => {
        batch.delete(voteDoc.ref);
      });
    batch.delete(doc(db, 'events', params.eventCode, 'questions', params.questionId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  if (params.wasActive) {
    await setActiveQuestion(params.eventCode, params.nextActiveQuestionId);
  }
}

export async function castVote(params: {
  eventCode: string;
  questionId: string;
  optionId: string;
  voterId: string;
}): Promise<void> {
  const voteId = `${params.questionId}_${params.voterId}`;
  const path = `events/${params.eventCode}/votes/${voteId}`;
  try {
    await setDoc(doc(db, 'events', params.eventCode, 'votes', voteId), {
      eventId: params.eventCode,
      questionId: params.questionId,
      optionId: params.optionId,
      voterId: params.voterId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resetEventVotes(eventCode: string): Promise<void> {
  const path = `events/${eventCode}/votes`;
  try {
    const snap = await getDocs(
      query(collection(db, 'events', eventCode, 'votes'), where('eventId', '==', eventCode))
    );
    const docs = snap.docs;
    for (let i = 0; i < docs.length; i += 400) {
      const batch = writeBatch(db);
      docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteEntireEvent(eventCode: string): Promise<void> {
  const path = `events/${eventCode}`;
  try {
    const votesSnap = await getDocs(
      query(collection(db, 'events', eventCode, 'votes'), where('eventId', '==', eventCode))
    );
    for (let i = 0; i < votesSnap.docs.length; i += 400) {
      const batch = writeBatch(db);
      votesSnap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }

    const questionsSnap = await getDocs(
      query(collection(db, 'events', eventCode, 'questions'), where('eventId', '==', eventCode))
    );
    for (let i = 0; i < questionsSnap.docs.length; i += 400) {
      const batch = writeBatch(db);
      questionsSnap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }

    await deleteDoc(doc(db, 'events', eventCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function computeQuestionResults(
  question: QuestionDoc | undefined,
  votes: VoteDoc[]
): { results: OptionResult[]; total: number } {
  if (!question) return { results: [], total: 0 };
  const questionVotes = votes.filter((v) => v.questionId === question.id);
  const total = questionVotes.length;
  const counts = new Map<string, number>();
  questionVotes.forEach((v) => {
    counts.set(v.optionId, (counts.get(v.optionId) ?? 0) + 1);
  });

  const results: OptionResult[] = question.optionIds.map((id, idx) => {
    const count = counts.get(id) ?? 0;
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return {
      id,
      label: question.optionLabels[idx] ?? id,
      count,
      percentage,
    };
  });

  return { results, total };
}

export function exportResultsCsv(event: EventDoc, questions: QuestionDoc[], votes: VoteDoc[]): void {
  const rows: string[][] = [
    ['Event Code', 'Event Title', 'Question', 'Option', 'Votes', 'Percentage'],
  ];

  questions.forEach((q) => {
    const { results } = computeQuestionResults(q, votes);
    results.forEach((r) => {
      rows.push([
        event.code,
        event.title,
        q.text,
        r.label,
        String(r.count),
        `${r.percentage}%`,
      ]);
    });
  });

  const csvContent =
    '\uFEFF' +
    rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sawtna-results-${event.code}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportBackupJson(event: EventDoc, questions: QuestionDoc[], votes: VoteDoc[]): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    event: {
      code: event.code,
      title: event.title,
      description: event.description,
      status: event.status,
      activeQuestionId: event.activeQuestionId,
    },
    questions: questions.map((q) => ({
      id: q.id,
      text: q.text,
      order: q.order,
      options: q.optionIds.map((id, idx) => ({
        id,
        label: q.optionLabels[idx] ?? id,
      })),
    })),
    votes: votes.map((v) => ({
      id: v.id,
      questionId: v.questionId,
      optionId: v.optionId,
    })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sawtna-backup-${event.code}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
