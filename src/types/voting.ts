import { Timestamp } from 'firebase/firestore';

export type Language = 'ar' | 'en';

export type VotingStatus = 'waiting' | 'open' | 'closed';

export interface EventDoc {
  code: string;
  title: string;
  description: string;
  ownerId: string;
  status: VotingStatus;
  activeQuestionId: string;
  timerSeconds?: number;
  votingOpenedAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface QuestionDoc {
  id: string;
  eventId: string;
  ownerId: string;
  text: string;
  order: number;
  optionIds: string[];
  optionLabels: string[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface VoteDoc {
  id: string;
  eventId: string;
  questionId: string;
  optionId: string;
  voterId: string;
  createdAt?: Timestamp;
}

export interface OptionResult {
  id: string;
  label: string;
  count: number;
  percentage: number;
}
