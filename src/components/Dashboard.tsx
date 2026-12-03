import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Monitor,
  Pencil,
  Plus,
  QrCode,
  Radio,
  Settings,
  Timer,
  Trash2,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Translations } from '../lib/i18n';
import { downloadEventQrPng } from '../lib/qrDownload';
import { buildShareUrl } from '../lib/routes';
import { DEFAULT_TIMER_SECONDS, useVotingCountdown } from '../lib/useVotingCountdown';
import {
  computeQuestionResults,
  deleteQuestion,
  setActiveQuestion,
  subscribeToQuestions,
  subscribeToVotes,
  updateEventStatus,
  updateEventTimer,
} from '../services/votingService';
import { EventDoc, QuestionDoc, VoteDoc, VotingStatus } from '../types/voting';
import { QuestionModal } from './QuestionModal';
import { SettingsModal } from './SettingsModal';

interface DashboardProps {
  events: EventDoc[];
  selectedCode: string;
  ownerId: string;
  t: Translations;
  loadingEvents: boolean;
  onSelectEvent: (code: string) => void;
  onOpenCreateEvent: () => void;
  onNavigate: (path: string) => void;
  onError: (err: Error) => void;
}

export function Dashboard({
  events,
  selectedCode,
  ownerId,
  t,
  loadingEvents,
  onSelectEvent,
  onOpenCreateEvent,
  onNavigate,
  onError,
}: DashboardProps) {
  const activeEvent = useMemo(
    () => events.find((ev) => ev.code === selectedCode) ?? events[0] ?? null,
    [events, selectedCode]
  );

  const [questions, setQuestions] = useState<QuestionDoc[]>([]);
  const [votes, setVotes] = useState<VoteDoc[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionDoc | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmDeleteQId, setConfirmDeleteQId] = useState<string | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [timerInput, setTimerInput] = useState<number>(DEFAULT_TIMER_SECONDS);
  const qrCanvasRef = useRef<HTMLDivElement | null>(null);
  const autoClosingRef = useRef(false);

  const { formattedTime, isExpired, remainingSeconds } = useVotingCountdown(activeEvent);

  useEffect(() => {
    setTimerInput(activeEvent?.timerSeconds ?? DEFAULT_TIMER_SECONDS);
    autoClosingRef.current = false;
  }, [activeEvent?.code, activeEvent?.timerSeconds]);

  useEffect(() => {
    if (
      activeEvent &&
      activeEvent.status === 'open' &&
      isExpired &&
      !autoClosingRef.current
    ) {
      autoClosingRef.current = true;
      void updateEventStatus(activeEvent.code, 'closed').finally(() => {
        autoClosingRef.current = false;
      });
    }
  }, [activeEvent, isExpired]);

  useEffect(() => {
    if (!activeEvent) {
      setQuestions([]);
      setVotes([]);
      return;
    }

    const unsubQuestions = subscribeToQuestions(activeEvent.code, setQuestions, onError);
    const unsubVotes = subscribeToVotes(activeEvent.code, setVotes, onError);

    return () => {
      unsubQuestions();
      unsubVotes();
    };
  }, [activeEvent?.code, onError]);

  const participantsCount = useMemo(() => {
    const uniqueVoters = new Set(votes.map((v) => v.voterId));
    return uniqueVoters.size;
  }, [votes]);

  const totalVotesCount = votes.length;

  function handleCopy(key: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  }

  async function handleStatusChange(nextStatus: VotingStatus) {
    if (!activeEvent) return;
    if (activeEvent.status === nextStatus && nextStatus !== 'open') return;
    setStatusUpdating(true);
    try {
      await updateEventStatus(
        activeEvent.code,
        nextStatus,
        nextStatus === 'open' ? timerInput : undefined
      );
    } finally {
      setStatusUpdating(false);
    }
  }

  async function handleTimerPresetChange(seconds: number) {
    const safe = Math.max(10, Math.min(3600, Math.round(seconds)));
    setTimerInput(safe);
    if (activeEvent) {
      await updateEventTimer(activeEvent.code, safe);
    }
  }

  function handleDownloadQr() {
    if (!activeEvent) return;
    const canvas = qrCanvasRef.current?.querySelector('canvas') ?? null;
    downloadEventQrPng(canvas, activeEvent.code, activeEvent.title);
  }

  async function handleActivateQuestion(questionId: string) {
    if (!activeEvent) return;
    await setActiveQuestion(activeEvent.code, questionId);
  }

  async function handleDeleteQuestion(q: QuestionDoc) {
    if (!activeEvent) return;
    const remaining = questions.filter((item) => item.id !== q.id);
    const nextActiveId = remaining[0]?.id ?? '';
    await deleteQuestion({
      eventCode: activeEvent.code,
      questionId: q.id,
      wasActive: activeEvent.activeQuestionId === q.id,
      nextActiveQuestionId: nextActiveId,
    });
    setConfirmDeleteQId(null);
  }

  if (loadingEvents) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="h-14 bg-white border border-slate-200 rounded-xl animate-pulse" />
        <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
        <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
      </main>
    );
  }

  if (!activeEvent) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">{t.noEventsTitle}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">{t.noEventsDesc}</p>
          <button
            type="button"
            onClick={onOpenCreateEvent}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.createFirstEvent}</span>
          </button>
        </div>
      </main>
    );
  }

  const voteUrl = buildShareUrl(`/vote/${activeEvent.code}`);
  const inviteScreenUrl = buildShareUrl(`/screen/invite/${activeEvent.code}`);
  const resultsScreenUrl = buildShareUrl(`/screen/results/${activeEvent.code}`);
  const cleanScreenUrl = buildShareUrl(`/screen/clean/${activeEvent.code}`);

  const statusMeta = {
    waiting: {
      title: t.statusWaitingTitle,
      desc: t.statusWaitingDesc,
      icon: Clock,
      boxClass: 'bg-amber-50 border-amber-200 text-amber-900',
      iconClass: 'text-amber-700',
    },
    open: {
      title: t.statusOpenTitle,
      desc: t.statusOpenDesc,
      icon: Radio,
      boxClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      iconClass: 'text-emerald-700',
    },
    closed: {
      title: t.statusClosedTitle,
      desc: t.statusClosedDesc,
      icon: Lock,
      boxClass: 'bg-rose-50 border-rose-200 text-rose-900',
      iconClass: 'text-rose-700',
    },
  }[activeEvent.status];

  const StatusIcon = statusMeta.icon;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Workspace Bar: Event Switcher + New Event + Additional Settings */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <label htmlFor="event-selector" className="text-sm font-medium text-slate-600">
            {t.myEvents}
          </label>
          <select
            id="event-selector"
            value={activeEvent.code}
            onChange={(e) => onSelectEvent(e.target.value)}
            className="h-10 ps-3 pe-8 text-sm font-medium bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            {events.map((ev) => (
              <option key={ev.code} value={ev.code}>
                {ev.title} ({ev.code})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenCreateEvent}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 text-sm font-medium text-indigo-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.newEvent}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>{t.moreSettings}</span>
        </button>
      </div>

      {/* 1. بيانات الفعالية (Event Info) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xs font-semibold text-slate-500 mb-4">{t.sectionEventInfo}</h2>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="min-w-0 space-y-2">
            <h1 className="text-2xl font-bold text-slate-900 truncate">{activeEvent.title}</h1>
            {activeEvent.description && (
              <p className="text-sm text-slate-600 max-w-2xl">{activeEvent.description}</p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">{t.eventCode}:</span>
                <span className="font-mono-tabular font-bold text-slate-900 tracking-wider">
                  {activeEvent.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('code', activeEvent.code)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'code' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <span className="text-slate-500 shrink-0">{t.shareLink}:</span>
                <span dir="ltr" className="text-slate-700 truncate max-w-[220px] sm:max-w-xs">
                  {voteUrl}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('voteUrl', voteUrl)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'voteUrl' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadQrBtn}</span>
              </button>
              <div ref={qrCanvasRef} className="hidden" aria-hidden="true">
                <QRCodeCanvas value={voteUrl} size={560} level="M" includeMargin />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-s border-slate-200 lg:ps-8">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">{t.participantsCount}</p>
              <p className="text-3xl font-bold font-mono-tabular text-slate-900">
                {participantsCount}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">{t.totalVotes}</p>
              <p className="text-3xl font-bold font-mono-tabular text-slate-900">
                {totalVotesCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. التحكم في التصويت (Voting Control - 3 Modes Only) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">{t.sectionVotingControl}</h2>
          <div className="flex items-center gap-2.5 flex-wrap">
            {activeEvent.status === 'open' && remainingSeconds !== null && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-mono-tabular font-semibold">
                <Timer className="w-3.5 h-3.5 text-indigo-300" />
                <span>{formattedTime}</span>
              </div>
            )}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-semibold ${statusMeta.boxClass}`}
            >
              <StatusIcon className={`w-4 h-4 shrink-0 ${statusMeta.iconClass}`} />
              <span>{statusMeta.title}</span>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-600">{statusMeta.desc}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 bg-slate-100 rounded-xl">
          {(
            [
              { key: 'waiting', label: t.modeWaiting, icon: Clock },
              { key: 'open', label: t.modeOpen, icon: Radio },
              { key: 'closed', label: t.modeClosed, icon: Lock },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const isSelected = activeEvent.status === mode.key;
            return (
              <button
                key={mode.key}
                type="button"
                disabled={statusUpdating}
                onClick={() => handleStatusChange(mode.key)}
                className={`h-11 px-4 flex items-center justify-center gap-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? mode.key === 'open'
                      ? 'bg-emerald-700 text-white'
                      : mode.key === 'closed'
                      ? 'bg-rose-700 text-white'
                      : 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Preset Timer Control */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Timer className="w-4 h-4 text-slate-500 shrink-0" />
            <span>{t.timerLabel}:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {[60, 120, 180, 300].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => void handleTimerPresetChange(preset)}
                className={`px-2.5 py-1.5 text-xs font-mono-tabular font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  timerInput === preset
                    ? 'bg-indigo-700 text-white border-indigo-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset} {t.timerSecondsUnit}
              </button>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={10}
                max={3600}
                value={timerInput}
                onChange={(e) => {
                  const val = Math.max(10, Math.min(3600, Number(e.target.value) || 120));
                  setTimerInput(val);
                }}
                onBlur={() => void handleTimerPresetChange(timerInput)}
                className="w-20 h-8 px-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <span className="text-xs text-slate-500">{t.timerSecondsUnit}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. إدارة التصويت (Questions Management) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">{t.sectionQuestions}</h2>
          <button
            type="button"
            onClick={() => {
              setEditingQuestion(null);
              setQuestionModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.createQuestionBtn}</span>
          </button>
        </div>

        {questions.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-300 rounded-xl">
            <p className="text-sm font-medium text-slate-800 mb-1">{t.noQuestionsTitle}</p>
            <p className="text-xs text-slate-500 mb-4">{t.noQuestionsDesc}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
            {questions.map((q, index) => {
              const isActive = activeEvent.activeQuestionId === q.id;
              const { results, total } = computeQuestionResults(q, votes);

              return (
                <div key={q.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                        <span className="font-mono-tabular font-semibold text-slate-700">
                          #{index + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {q.optionLabels.length} {t.optionsCountLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {total} {t.votesLabel}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">{q.text}</h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-lg whitespace-nowrap">
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.activeForAudience}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleActivateQuestion(q.id)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t.setAsActive}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setEditingQuestion(q);
                          setQuestionModalOpen(true);
                        }}
                        aria-label={t.edit}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {confirmDeleteQId === q.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            {t.delete}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteQId(null)}
                            className="px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteQId(q.id)}
                          aria-label={t.delete}
                          className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Compact Options Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {results.map((opt) => (
                      <div
                        key={opt.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 bg-slate-50 rounded-lg text-sm"
                      >
                        <span className="text-slate-800 truncate">{opt.label}</span>
                        <span className="font-mono-tabular text-xs font-semibold text-slate-600 shrink-0">
                          {opt.percentage}% ({opt.count})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. شاشات العرض (Display Screens - Consolidated 3 Options) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">{t.sectionScreens}</h2>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
          {[
            {
              key: 'invite',
              title: t.screenInviteTitle,
              desc: t.screenInviteDesc,
              icon: QrCode,
              path: `/screen/invite/${activeEvent.code}`,
              fullUrl: inviteScreenUrl,
            },
            {
              key: 'results',
              title: t.screenResultsTitle,
              desc: t.screenResultsDesc,
              icon: BarChart3,
              path: `/screen/results/${activeEvent.code}`,
              fullUrl: resultsScreenUrl,
            },
            {
              key: 'clean',
              title: t.screenCleanTitle,
              desc: t.screenCleanDesc,
              icon: Monitor,
              path: `/screen/clean/${activeEvent.code}`,
              fullUrl: cleanScreenUrl,
            },
          ].map((screen) => {
            const Icon = screen.icon;
            const isCopied = copiedKey === screen.key;
            return (
              <div
                key={screen.key}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-slate-100 text-slate-700 rounded-lg shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{screen.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{screen.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(screen.key, screen.fullUrl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copyScreenLink}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(screen.path)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t.launchScreen}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modals */}
      <QuestionModal
        isOpen={questionModalOpen}
        eventCode={activeEvent.code}
        ownerId={ownerId}
        editingQuestion={editingQuestion}
        nextOrder={questions.length}
        shouldSetActiveByDefault={questions.length === 0 || !activeEvent.activeQuestionId}
        t={t}
        onClose={() => setQuestionModalOpen(false)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        event={activeEvent}
        questions={questions}
        votes={votes}
        t={t}
        onClose={() => setSettingsOpen(false)}
        onDeleted={() => {
          const remaining = events.filter((e) => e.code !== activeEvent.code);
          if (remaining[0]) {
            onSelectEvent(remaining[0].code);
          }
        }}
      />
    </main>
  );
}
