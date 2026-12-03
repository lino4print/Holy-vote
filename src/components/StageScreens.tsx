import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Home, Maximize2, Minimize2, Timer, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { Translations } from '../lib/i18n';
import { downloadEventQrPng } from '../lib/qrDownload';
import { buildShareUrl } from '../lib/routes';
import { useVotingCountdown } from '../lib/useVotingCountdown';
import { isValidEventCode, normalizeEventCode } from '../lib/validation';
import {
  computeQuestionResults,
  subscribeToEvent,
  subscribeToQuestions,
  subscribeToVotes,
} from '../services/votingService';
import { EventDoc, Language, QuestionDoc, VoteDoc } from '../types/voting';

export type ScreenMode = 'invite' | 'results' | 'clean';

interface StageScreensProps {
  mode: ScreenMode;
  code: string;
  lang: Language;
  t: Translations;
  onNavigate: (path: string) => void;
  onError: (err: Error) => void;
}

const BAR_COLORS = [
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-amber-500',
  'bg-rose-600',
  'bg-sky-600',
  'bg-violet-600',
];

export function StageScreens({
  mode,
  code,
  lang,
  t,
  onNavigate,
  onError,
}: StageScreensProps) {
  const normalizedCode = normalizeEventCode(code);
  const [event, setEvent] = useState<EventDoc | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [questions, setQuestions] = useState<QuestionDoc[]>([]);
  const [votes, setVotes] = useState<VoteDoc[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!isValidEventCode(normalizedCode)) {
      setLoaded(true);
      return;
    }

    const unsubEvent = subscribeToEvent(
      normalizedCode,
      (ev) => {
        setEvent(ev);
        setLoaded(true);
      },
      onError
    );
    const unsubQuestions = subscribeToQuestions(normalizedCode, setQuestions, onError);
    const unsubVotes = subscribeToVotes(normalizedCode, setVotes, onError);

    return () => {
      unsubEvent();
      unsubQuestions();
      unsubVotes();
    };
  }, [normalizedCode, onError]);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeQuestion = useMemo(() => {
    if (!event?.activeQuestionId) return undefined;
    return questions.find((q) => q.id === event.activeQuestionId);
  }, [event, questions]);

  const { results, total } = useMemo(
    () => computeQuestionResults(activeQuestion, votes),
    [activeQuestion, votes]
  );

  const participantsCount = useMemo(() => new Set(votes.map((v) => v.voterId)).size, [votes]);
  const { formattedTime, isExpired, remainingSeconds } = useVotingCountdown(event);
  const qrCanvasRef = useRef<HTMLDivElement | null>(null);

  const voteUrl = buildShareUrl(`/vote/${normalizedCode}`);

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  function handleDownloadQr() {
    if (!event) return;
    const canvas = qrCanvasRef.current?.querySelector('canvas') ?? null;
    downloadEventQrPng(canvas, event.code, event.title);
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-8">
        <p className="text-lg text-slate-300">{t.loading}</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-8 text-center">
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{t.eventNotFoundError}</h1>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-5 py-2.5 text-sm font-semibold bg-white text-slate-900 rounded-lg cursor-pointer"
            >
              {t.backToHome}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="px-5 py-2.5 text-sm font-medium bg-slate-800 text-white rounded-lg cursor-pointer"
            >
              {t.backToDashboard}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const effectiveStatus = isExpired ? 'closed' : event.status;

  // 1. Clean Projector / LED Screen: ZERO admin controls or navigation chrome
  if (mode === 'clean') {
    const showQrStage = event.status === 'waiting' || !activeQuestion;

    return (
      <div
        onDoubleClick={toggleFullscreen}
        className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-8 sm:p-12 lg:p-16 select-none"
      >
        {showQrStage ? (
          <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 max-w-6xl mx-auto w-full">
            <div className="space-y-6 text-center lg:text-start max-w-xl">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-balance">
                {event.title}
              </h1>
              {event.description && (
                <p className="text-xl text-slate-300 leading-relaxed">{event.description}</p>
              )}
              <div className="pt-4">
                <p className="text-sm font-medium text-slate-400 mb-2">{t.enterPinLabel}</p>
                <p
                  dir="ltr"
                  className="inline-block font-mono-tabular text-5xl sm:text-6xl font-bold tracking-[0.2em] text-indigo-300"
                >
                  {event.code}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl shrink-0">
              <QRCodeSVG value={voteUrl} size={280} level="M" />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center max-w-6xl mx-auto w-full space-y-10">
            <div className="flex items-start justify-between gap-8">
              <div className="space-y-2">
                <p className="text-base sm:text-lg font-medium text-indigo-300">{event.title}</p>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-balance">
                  {activeQuestion.text}
                </h1>
              </div>

              <div className="hidden sm:flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-3 shrink-0">
                <div className="bg-white p-2 rounded-lg">
                  <QRCodeSVG value={voteUrl} size={84} level="M" />
                </div>
                <div className="pe-2">
                  <p className="text-xs text-slate-400">{t.enterPinLabel}</p>
                  <p dir="ltr" className="font-mono-tabular text-2xl font-bold text-white tracking-wider">
                    {event.code}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {results.map((r, idx) => (
                <div key={r.id} className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-6">
                    <span className="text-xl sm:text-2xl font-semibold text-white">
                      {r.label}
                    </span>
                    <div className="flex items-baseline gap-3 font-mono-tabular shrink-0">
                      <span className="text-lg text-slate-400">
                        {r.count} {t.votesLabel}
                      </span>
                      <span className="text-3xl sm:text-4xl font-bold text-white">
                        {r.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="h-6 sm:h-7 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ scaleX: r.percentage / 100 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      style={{ originX: lang === 'ar' ? 1 : 0 }}
                      className={`h-full w-full rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4 text-slate-400 text-base">
              <span className="font-mono-tabular">
                {t.totalVotes}: <strong className="text-white">{total}</strong>
              </span>
              <div className="flex items-center gap-6">
                {effectiveStatus === 'open' && remainingSeconds !== null && (
                  <span className="inline-flex items-center gap-2 font-mono-tabular text-2xl font-bold text-indigo-300">
                    <Timer className="w-5 h-5" />
                    <span>{formattedTime}</span>
                  </span>
                )}
                <span>
                  {effectiveStatus === 'open' ? t.statusOpenTitle : t.statusClosedTitle}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Shared Presenter Toolbar for Invite & Results screens
  const toolbar = (
    <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-slate-950/90">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <Home className="w-3.5 h-3.5" />
          <span>{t.backToHome}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <BackIcon className="w-3.5 h-3.5" />
          <span>{t.backToDashboard}</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate(`/screen/invite/${event.code}`)}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'invite'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          QR
        </button>
        <button
          type="button"
          onClick={() => onNavigate(`/screen/results/${event.code}`)}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'results'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          {t.liveResultsHeader}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  // 2. Invite Screen
  if (mode === 'invite') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col">
        {toolbar}

        <div className="flex-1 max-w-6xl mx-auto w-full px-6 py-10 sm:py-16 flex flex-col justify-center gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3 text-sm text-indigo-300 font-medium">
                <span>{t.scanToVote}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                  <Users className="w-4 h-4" />
                  {participantsCount} {t.participantsCount}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-balance">
                {event.title}
              </h1>
              {event.description && (
                <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
                  {event.description}
                </p>
              )}

              <div className="pt-2 space-y-2">
                <p className="text-sm text-slate-400">{t.enterPinLabel}</p>
                <p
                  dir="ltr"
                  className="inline-block font-mono-tabular text-4xl sm:text-5xl font-bold tracking-[0.2em] text-white"
                >
                  {event.code}
                </p>
                <p className="text-sm text-slate-400 pt-1">
                  {t.orVisit}{' '}
                  <span dir="ltr" className="text-indigo-300 font-mono-tabular break-all">
                    {voteUrl}
                  </span>
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-4">
              <div className="bg-white p-6 sm:p-8 rounded-2xl">
                <QRCodeSVG value={voteUrl} size={260} level="M" />
              </div>
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>{t.downloadQrBtn}</span>
              </button>
              <div ref={qrCanvasRef} className="hidden" aria-hidden="true">
                <QRCodeCanvas value={voteUrl} size={560} level="M" includeMargin />
              </div>
            </div>
          </div>

          {/* 3-Step Join Guide */}
          <div className="pt-8 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <h2 className="text-base font-semibold text-white mb-1">{t.step1Title}</h2>
              <p className="text-sm text-slate-400">{t.step1Desc}</p>
            </div>
            <div>
              <h2 className="text-base font-semibold text-white mb-1">{t.step2Title}</h2>
              <p className="text-sm text-slate-400">{t.step2Desc}</p>
            </div>
            <div>
              <h2 className="text-base font-semibold text-white mb-1">{t.step3Title}</h2>
              <p className="text-sm text-slate-400">{t.step3Desc}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Live Results Display Screen
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {toolbar}

      <div className="flex-1 max-w-6xl mx-auto w-full px-6 py-10 flex flex-col justify-center">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 mb-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-3 text-sm text-slate-400 flex-wrap">
              <span className="text-indigo-300 font-medium">{event.title}</span>
              <span aria-hidden="true">·</span>
              <span>
                {effectiveStatus === 'open'
                  ? t.statusOpenTitle
                  : effectiveStatus === 'closed'
                  ? t.statusClosedTitle
                  : t.statusWaitingTitle}
              </span>
              {effectiveStatus === 'open' && remainingSeconds !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-base font-bold text-white bg-indigo-700 px-3 py-0.5 rounded-lg">
                    <Timer className="w-4 h-4" />
                    <span>{formattedTime}</span>
                  </span>
                </>
              )}
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-balance">
              {activeQuestion ? activeQuestion.text : t.noActiveQuestionTitle}
            </h1>
          </div>

          <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl p-3.5 shrink-0 self-start">
            <div className="bg-white p-2 rounded-lg">
              <QRCodeSVG value={voteUrl} size={76} level="M" />
            </div>
            <div className="pe-2 space-y-0.5">
              <p className="text-xs text-slate-400">{t.enterPinLabel}</p>
              <p dir="ltr" className="font-mono-tabular text-xl font-bold tracking-wider">
                {event.code}
              </p>
              <p className="text-xs text-slate-400 font-mono-tabular">
                {total} {t.votesLabel}
              </p>
            </div>
          </div>
        </div>

        {activeQuestion ? (
          <div className="space-y-6">
            {results.map((r, idx) => (
              <div key={r.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-lg sm:text-2xl font-semibold text-white">
                    {r.label}
                  </span>
                  <div className="flex items-baseline gap-3 font-mono-tabular shrink-0">
                    <span className="text-sm sm:text-base text-slate-400">
                      {r.count} {t.votesLabel}
                    </span>
                    <span className="text-2xl sm:text-3xl font-bold text-white">
                      {r.percentage}%
                    </span>
                  </div>
                </div>
                <div className="h-5 sm:h-6 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: r.percentage / 100 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    style={{ originX: lang === 'ar' ? 1 : 0 }}
                    className={`h-full w-full rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                  />
                </div>
              </div>
            ))}
            {total === 0 && (
              <p className="text-sm text-slate-400 pt-2">{t.waitingForVotes}</p>
            )}
          </div>
        ) : (
          <p className="text-lg text-slate-400">{t.noActiveQuestionDesc}</p>
        )}
      </div>
    </div>
  );
}
