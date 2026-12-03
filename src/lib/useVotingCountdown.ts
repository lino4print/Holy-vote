import { useEffect, useState } from 'react';
import { EventDoc } from '../types/voting';

export const DEFAULT_TIMER_SECONDS = 120;

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useVotingCountdown(event: EventDoc | null): {
  remainingSeconds: number | null;
  formattedTime: string;
  isExpired: boolean;
  durationSeconds: number;
} {
  const durationSeconds =
    typeof event?.timerSeconds === 'number' ? event.timerSeconds : DEFAULT_TIMER_SECONDS;

  const computeRemaining = (): number | null => {
    if (!event || event.status !== 'open' || durationSeconds <= 0) {
      return null;
    }
    const openedMs = event.votingOpenedAt?.toMillis?.() ?? Date.now();
    const endMs = openedMs + durationSeconds * 1000;
    const diffSec = Math.ceil((endMs - Date.now()) / 1000);
    return Math.max(0, diffSec);
  };

  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(computeRemaining);

  useEffect(() => {
    setRemainingSeconds(computeRemaining());

    if (!event || event.status !== 'open' || durationSeconds <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds(computeRemaining());
    }, 500);

    return () => window.clearInterval(timer);
  }, [event?.code, event?.status, event?.timerSeconds, event?.votingOpenedAt?.toMillis?.()]);

  const isExpired =
    Boolean(event && event.status === 'open' && durationSeconds > 0 && remainingSeconds === 0);

  return {
    remainingSeconds,
    formattedTime: remainingSeconds !== null ? formatCountdown(remainingSeconds) : '',
    isExpired,
    durationSeconds,
  };
}
