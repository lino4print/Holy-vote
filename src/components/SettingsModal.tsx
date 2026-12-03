import React, { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Trash2, X } from 'lucide-react';
import { Translations } from '../lib/i18n';
import { VALIDATION_LIMITS } from '../lib/validation';
import {
  deleteEntireEvent,
  exportBackupJson,
  exportResultsCsv,
  resetEventVotes,
  updateEventMeta,
} from '../services/votingService';
import { EventDoc, QuestionDoc, VoteDoc } from '../types/voting';

interface SettingsModalProps {
  isOpen: boolean;
  event: EventDoc;
  questions: QuestionDoc[];
  votes: VoteDoc[];
  t: Translations;
  onClose: () => void;
  onDeleted: () => void;
}

export function SettingsModal({
  isOpen,
  event,
  questions,
  votes,
  t,
  onClose,
  onDeleted,
}: SettingsModalProps) {
  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description);
  const [savingMeta, setSavingMeta] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'delete' | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(event.title);
      setDescription(event.description);
      setConfirmAction(null);
    }
  }, [isOpen, event]);

  if (!isOpen) return null;

  async function handleSaveMeta(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSavingMeta(true);
    try {
      await updateEventMeta(event.code, title, description);
      onClose();
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleResetVotes() {
    setProcessing(true);
    try {
      await resetEventVotes(event.code);
      setConfirmAction(null);
      onClose();
    } finally {
      setProcessing(false);
    }
  }

  async function handleDeleteEvent() {
    setProcessing(true);
    try {
      await deleteEntireEvent(event.code);
      setConfirmAction(null);
      onDeleted();
      onClose();
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t.settingsTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.settingsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Edit Event Info */}
          <form onSubmit={handleSaveMeta} className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">{t.editEventSection}</h3>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t.eventTitleLabel}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={VALIDATION_LIMITS.TITLE_MAX}
                required
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t.eventDescLabel}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={VALIDATION_LIMITS.DESC_MAX}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingMeta}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {savingMeta ? t.loading : t.saveChanges}
              </button>
            </div>
          </form>

          {/* Export & Backup */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">{t.dataActionsSection}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => exportResultsCsv(event, questions, votes)}
                className="p-3.5 text-start border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-slate-900 mb-1">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-700 shrink-0" />
                  <span>{t.exportCsvBtn}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{t.exportCsvDesc}</p>
              </button>

              <button
                type="button"
                onClick={() => exportBackupJson(event, questions, votes)}
                className="p-3.5 text-start border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-slate-900 mb-1">
                  <Download className="w-4 h-4 text-indigo-700 shrink-0" />
                  <span>{t.backupJsonBtn}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{t.backupJsonDesc}</p>
              </button>
            </div>
          </div>

          {/* Reset & Delete */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">{t.dangerZoneSection}</h3>

            {confirmAction === 'reset' ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg space-y-3">
                <p className="text-sm font-medium text-amber-900">{t.resetVotesConfirm}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleResetVotes}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {processing ? t.loading : t.confirmAction}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-amber-100 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {t.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 p-3.5 border border-slate-200 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-900">{t.resetVotesBtn}</p>
                  <p className="text-xs text-slate-500">{t.resetVotesDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.resetVotesBtn}</span>
                </button>
              </div>
            )}

            {confirmAction === 'delete' ? (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg space-y-3">
                <p className="text-sm font-medium text-rose-900">{t.deleteEventConfirm}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleDeleteEvent}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {processing ? t.loading : t.confirmAction}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-rose-100 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {t.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 p-3.5 border border-slate-200 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-900">{t.deleteEventBtn}</p>
                  <p className="text-xs text-slate-500">{t.deleteEventDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmAction('delete')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.deleteEventBtn}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
