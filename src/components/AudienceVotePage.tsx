import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Lock, Timer } from 'lucide-react';
import { motion } from 'motion/react';
import { Translations } from '../lib/i18n';
import { useVotingCountdown } from '../lib/useVotingCountdown';
import {
  clearLocalVotedOption,
  getLocalVotedOption,
  getOrCreateVoterId,
  isValidEventCode,
  normalizeEventCode,
  setLocalVotedOption,
} from '../lib/validation';
import {
  castVote,
  checkEventExists,
  computeQuestionResults,
  subscribeToEvent,
  subscribeToQuestions,
  subscribeToVotes,
} from '../services/votingService';
import { EventDoc, Language, QuestionDoc, VoteDoc } from '../types/voting';

interface AudienceVotePageProps {
  initialCode?: string;
  lang: Language;
  t: Translations;
  onNavigate: (path: string) => void;
  onError: (err: Error) => void;
}

export function AudienceVotePage({
  initialCode,
  lang,
  t,
  onNavigate,
  onError,
}: AudienceVotePageProps) {
  const [pinInput, setPinInput] = useState(initialCode ? normalizeEventCode(initialCode) : '');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);

  const activeCode = initialCode && isValidEventCode(normalizeEventCode(initialCode))
    ? normalizeEventCode(initialCode)
    : '';

  const [event, setEvent] = useState<EventDoc | null>(null);
  const [eventLoaded, setEventLoaded] = useState(false);
  const [questions, setQuestions] = useState<QuestionDoc[]>([]);
  const [votes, setVotes] = useState<VoteDoc[]>([]);
  const [votesLoaded, setVotesLoaded] = useState(false);

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [voteError, setVoteError] = useState('');

  const voterId = useMemo(() => getOrCreateVoterId(), []);

  useEffect(() => {
    setPinInput(initialCode ? normalizeEventCode(initialCode) : '');
  }, [initialCode]);

  useEffect(() => {
    if (!activeCode) {
      setEvent(null);
      setEventLoaded(false);
      setQuestions([]);
      setVotes([]);
      setVotesLoaded(false);
      return;
    }

    setEventLoaded(false);
    setVotesLoaded(false);

    const unsubEvent = subscribeToEvent(
      activeCode,
      (ev) => {
        setEvent(ev);
        setEventLoaded(true);
      },
      onError
    );

    const unsubQuestions = subscribeToQuestions(activeCode, setQuestions, onError);
    const unsubVotes = subscribeToVotes(
      activeCode,
      (v) => {
        setVotes(v);
        setVotesLoaded(true);
      },
      onError
    );

    return () => {
      unsubEvent();
      unsubQuestions();
      unsubVotes();
    };
  }, [activeCode, onError]);

  const activeQuestion = useMemo(() => {
    if (!event || !event.activeQuestionId) return undefined;
    return questions.find((q) => q.id === event.activeQuestionId);
  }, [event, questions]);

  // Check authoritative Firestore votes list first; sync local cache if votes were reset
  const serverVote = useMemo(() => {
    if (!activeQuestion) return undefined;
    return votes.find((v) => v.questionId === activeQuestion.id && v.voterId === voterId);
  }, [activeQuestion, votes, voterId]);

  useEffect(() => {
    if (!activeCode || !activeQuestion || !votesLoaded) return;
    if (serverVote) {
      setLocalVotedOption(activeCode, activeQuestion.id, serverVote.optionId);
    } else {
      clearLocalVotedOption(activeCode, activeQuestion.id);
    }
  }, [activeCode, activeQuestion, votesLoaded, serverVote]);

  useEffect(() => {
    setSelectedOptionId(null);
    setVoteError('');
  }, [activeQuestion?.id]);

  const votedOptionId = useMemo(() => {
    if (!activeCode || !activeQuestion) return null;
    if (serverVote) return serverVote.optionId;
    if (!votesLoaded) return getLocalVotedOption(activeCode, activeQuestion.id);
    return null;
  }, [activeCode, activeQuestion, serverVote, votesLoaded]);

  const { results, total } = useMemo(
    () => computeQuestionResults(activeQuestion, votes),
    [activeQuestion, votes]
  );

  const { formattedTime, isExpired, remainingSeconds } = useVotingCountdown(event);
  const effectiveStatus = event ? (isExpired ? 'closed' : event.status) : 'waiting';
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  async function handleJoinSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = normalizeEventCode(pinInput);
    if (!isValidEventCode(code)) {
      setJoinError(t.invalidCodeError);
      return;
    }
    setJoining(true);
    setJoinError('');
    try {
      const exists = await checkEventExists(code);
      if (!exists) {
        setJoinError(t.eventNotFoundError);
        return;
      }
      onNavigate(`/vote/${code}`);
    } catch {
      setJoinError(t.eventNotFoundError);
    } finally {
      setJoining(false);
    }
  }

  async function handleSubmitVote() {
    if (!event || !activeQuestion || !selectedOptionId || votedOptionId) return;
    setSubmitting(true);
    setVoteError('');
    try {
      await castVote({
        eventCode: event.code,
        questionId: activeQuestion.id,
        optionId: selectedOptionId,
        voterId,
      });
      setLocalVotedOption(event.code, activeQuestion.id, selectedOptionId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        setVoteError(t.alreadyVotedNotice);
      } else {
        setVoteError(t.errorTitle);
      }
    } finally {
      setSubmitting(false);
    }
  }

  // View 1: Enter Event Code
  if (!activeCode) {
    return (
      <main className="max-w-md mx-auto px-4 py-12 space-y-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.backToHome}</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 mb-1.5">{t.audienceJoinTitle}</h1>
            <p className="text-sm text-slate-600">{t.audienceJoinSubtitle}</p>
          </div>
          <form onSubmit={handleJoinSubmit} className="space-y-3">
            <input
              type="text"
              value={pinInput}
              onChange={(e) => {
                setPinInput(normalizeEventCode(e.target.value));
                if (joinError) setJoinError('');
              }}
              placeholder={t.enterCodePlaceholder}
              maxLength={6}
              dir="ltr"
              className="w-full h-12 px-4 text-center font-mono-tabular text-lg tracking-widest uppercase bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
            {joinError && (
              <p className="text-xs font-medium text-rose-700" role="alert">
                {joinError}
              </p>
            )}
            <button
              type="submit"
              disabled={joining}
              className="w-full h-12 px-5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {joining ? t.loading : t.joinRoomBtn}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Loading state
  if (!eventLoaded) {
    return (
      <main className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4 animate-pulse">
          <div className="h-6 bg-slate-200 rounded w-1/2" />
          <div className="h-14 bg-slate-100 rounded-lg" />
          <div className="h-14 bg-slate-100 rounded-lg" />
        </div>
      </main>
    );
  }

  // Event not found
  if (!event) {
    return (
      <main className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="text-lg font-semibold text-slate-900">{t.eventNotFoundError}</h1>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/vote')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors cursor-pointer"
            >
              {t.retry}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {t.backToHome}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const chosenLabel = votedOptionId
    ? activeQuestion?.optionLabels[activeQuestion.optionIds.indexOf(votedOptionId)]
    : null;

  return (
    <main className="max-w-xl mx-auto px-4 py-8 sm:py-10 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.backToHome}</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Event Header */}
        <div className="px-6 py-5 border-b border-slate-200">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-500 mb-1.5">
            <span className="font-mono-tabular font-semibold text-slate-700">
              {event.code}
            </span>
            <div className="flex items-center gap-3">
              {effectiveStatus === 'open' && remainingSeconds !== null && (
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-md">
                  <Timer className="w-3.5 h-3.5" />
                  <span>{formattedTime}</span>
                </span>
              )}
              <span>
                {effectiveStatus === 'open'
                  ? t.statusOpenTitle
                  : effectiveStatus === 'closed'
                  ? t.statusClosedTitle
                  : t.statusWaitingTitle}
              </span>
            </div>
          </div>
          <h1 className="text-xl font-bold text-slate-900">{event.title}</h1>
          {event.description && (
            <p className="text-sm text-slate-600 mt-1">{event.description}</p>
          )}
        </div>

        {/* Body by Status */}
        <div className="p-6">
          {effectiveStatus === 'waiting' && (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 mx-auto bg-amber-50 text-amber-700 border border-amber-200 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{t.waitingScreenTitle}</h2>
              <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                {t.waitingScreenDesc}
              </p>
            </div>
          )}

          {effectiveStatus !== 'waiting' && !activeQuestion && (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 mx-auto bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{t.noActiveQuestionTitle}</h2>
              <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                {t.noActiveQuestionDesc}
              </p>
            </div>
          )}

          {effectiveStatus === 'open' && activeQuestion && !votedOptionId && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 leading-snug mb-1.5">
                  {activeQuestion.text}
                </h2>
                <p className="text-xs text-slate-500">{t.selectOptionHint}</p>
              </div>

              <div className="space-y-2.5">
                {activeQuestion.optionIds.map((optId, idx) => {
                  const label = activeQuestion.optionLabels[idx] ?? optId;
                  const isSelected = selectedOptionId === optId;
                  return (
                    <button
                      key={optId}
                      type="button"
                      onClick={() => setSelectedOptionId(optId)}
                      className={`w-full min-h-[54px] px-4 py-3 text-start flex items-center gap-3 border rounded-xl transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-900'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-mono-tabular font-semibold shrink-0 ${
                          isSelected
                            ? 'bg-indigo-700 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-base font-medium leading-snug">{label}</span>
                    </button>
                  );
                })}
              </div>

              {voteError && (
                <p className="text-xs font-medium text-rose-700" role="alert">
                  {voteError}
                </p>
              )}

              <button
                type="button"
                disabled={!selectedOptionId || submitting}
                onClick={handleSubmitVote}
                className="w-full h-12 px-5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
              >
                {submitting ? t.submittingVote : t.submitVoteBtn}
              </button>
            </div>
          )}

          {/* Voted Confirmation + Live Results */}
          {effectiveStatus === 'open' && activeQuestion && votedOptionId && (
            <div className="space-y-6">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-emerald-950">{t.voteRecordedTitle}</h2>
                  <p className="text-xs text-emerald-800 mt-0.5">{t.voteRecordedDesc}</p>
                  {chosenLabel && (
                    <p className="text-xs font-semibold text-emerald-900 mt-2">
                      {t.yourChoiceLabel} {chosenLabel}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{t.liveResultsHeader}</span>
                  <span className="font-mono-tabular">
                    {total} {t.votesLabel}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{activeQuestion.text}</h3>

                <div className="space-y-2.5 pt-1">
                  {results.map((r) => {
                    const isMine = r.id === votedOptionId;
                    return (
                      <div key={r.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span
                            className={`font-medium ${
                              isMine ? 'text-indigo-700 font-semibold' : 'text-slate-800'
                            }`}
                          >
                            {r.label}
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-slate-700 shrink-0">
                            {r.percentage}% ({r.count})
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={false}
                            animate={{ scaleX: r.percentage / 100 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            style={{ originX: lang === 'ar' ? 1 : 0 }}
                            className={`h-full w-full rounded-full ${
                              isMine ? 'bg-indigo-700' : 'bg-slate-400'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Voting Closed View */}
          {effectiveStatus === 'closed' && activeQuestion && (
            <div className="space-y-6">
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
                <Lock className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-rose-950">{t.closedScreenTitle}</h2>
                  <p className="text-xs text-rose-800 mt-0.5">{t.closedScreenDesc}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{t.liveResultsHeader}</span>
                  <span className="font-mono-tabular">
                    {total} {t.votesLabel}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{activeQuestion.text}</h3>

                <div className="space-y-2.5 pt-1">
                  {results.map((r) => (
                    <div key={r.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-slate-800">{r.label}</span>
                        <span className="font-mono-tabular text-xs font-semibold text-slate-700 shrink-0">
                          {r.percentage}% ({r.count})
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ scaleX: r.percentage / 100 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          style={{ originX: lang === 'ar' ? 1 : 0 }}
                          className="h-full w-full bg-indigo-700 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
