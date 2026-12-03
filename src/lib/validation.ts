export const VALIDATION_LIMITS = {
  CODE_LENGTH: 6,
  CODE_REGEX: /^[A-Z0-9]{6}$/,
  TITLE_MIN: 1,
  TITLE_MAX: 120,
  DESC_MAX: 300,
  QUESTION_MIN: 1,
  QUESTION_MAX: 300,
  OPTION_MIN: 1,
  OPTION_MAX: 200,
  MIN_OPTIONS: 2,
  MAX_OPTIONS: 12,
  SUB_ID_REGEX: /^[a-zA-Z0-9-]+$/,
} as const;

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function normalizeEventCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function isValidEventCode(code: string): boolean {
  return VALIDATION_LIMITS.CODE_REGEX.test(code);
}

export function generateEventCode(): string {
  let code = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export function generateSubId(prefix = 'id'): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${hex}`;
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateQuestionPayload(
  questionText: string,
  rawOptions: string[]
): { text: string; labels: string[] } {
  const text = sanitizeText(questionText, VALIDATION_LIMITS.QUESTION_MAX);
  if (text.length < VALIDATION_LIMITS.QUESTION_MIN) {
    throw new Error('Question text cannot be empty.');
  }

  const labels = rawOptions
    .map((opt) => sanitizeText(opt, VALIDATION_LIMITS.OPTION_MAX))
    .filter((opt) => opt.length >= VALIDATION_LIMITS.OPTION_MIN);

  if (
    labels.length < VALIDATION_LIMITS.MIN_OPTIONS ||
    labels.length > VALIDATION_LIMITS.MAX_OPTIONS
  ) {
    throw new Error('Question must have between 2 and 12 non-empty options.');
  }

  return { text, labels };
}

const VOTER_ID_KEY = 'sawtna_voter_id_v1';

export function getOrCreateVoterId(): string {
  try {
    const existing = localStorage.getItem(VOTER_ID_KEY);
    if (existing && /^[a-zA-Z0-9-]{8,64}$/.test(existing)) {
      return existing;
    }
    const fresh = generateSubId('voter');
    localStorage.setItem(VOTER_ID_KEY, fresh);
    return fresh;
  } catch {
    return generateSubId('voter');
  }
}

function voteStorageKey(eventCode: string, questionId: string): string {
  return `sawtna_vote_${eventCode}_${questionId}`;
}

export function getLocalVotedOption(eventCode: string, questionId: string): string | null {
  try {
    return localStorage.getItem(voteStorageKey(eventCode, questionId));
  } catch {
    return null;
  }
}

export function setLocalVotedOption(
  eventCode: string,
  questionId: string,
  optionId: string
): void {
  try {
    localStorage.setItem(voteStorageKey(eventCode, questionId), optionId);
  } catch {
    // Ignore storage errors in private browsing modes
  }
}

export function clearLocalVotedOption(eventCode: string, questionId: string): void {
  try {
    localStorage.removeItem(voteStorageKey(eventCode, questionId));
  } catch {
    // Ignore storage errors
  }
}
