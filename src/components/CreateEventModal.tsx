import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Translations } from '../lib/i18n';
import { VALIDATION_LIMITS } from '../lib/validation';
import { createEventWithInitialQuestion } from '../services/votingService';

interface CreateEventModalProps {
  isOpen: boolean;
  ownerId: string;
  t: Translations;
  onClose: () => void;
  onCreated: (eventCode: string) => void;
}

export function CreateEventModal({
  isOpen,
  ownerId,
  t,
  onClose,
  onCreated,
}: CreateEventModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  function handleAddOption() {
    if (options.length < VALIDATION_LIMITS.MAX_OPTIONS) {
      setOptions([...options, '']);
    }
  }

  function handleRemoveOption(index: number) {
    if (options.length > VALIDATION_LIMITS.MIN_OPTIONS) {
      setOptions(options.filter((_, idx) => idx !== index));
    }
  }

  function handleOptionChange(index: number, value: string) {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError(t.eventTitlePlaceholder);
      return;
    }

    const trimmedQuestion = questionText.trim();
    const nonEmptyOptions = options.map((o) => o.trim()).filter(Boolean);
    if (trimmedQuestion && nonEmptyOptions.length < VALIDATION_LIMITS.MIN_OPTIONS) {
      setError(t.minOptionsHint);
      return;
    }

    setSaving(true);
    setError('');
    try {
      const code = await createEventWithInitialQuestion({
        ownerId,
        title,
        description,
        timerSeconds,
        questionText: trimmedQuestion || undefined,
        options: trimmedQuestion ? nonEmptyOptions : undefined,
      });
      setTitle('');
      setDescription('');
      setTimerSeconds(120);
      setQuestionText('');
      setOptions(['', '']);
      onCreated(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSaving(false);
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
            <h2 className="text-lg font-semibold text-slate-900">{t.createEventModalTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.createEventModalSubtitle}</p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">
              {t.eventTitleLabel}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={VALIDATION_LIMITS.TITLE_MAX}
              placeholder={t.eventTitlePlaceholder}
              required
              className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">
              {t.eventDescLabel}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={VALIDATION_LIMITS.DESC_MAX}
              placeholder={t.eventDescPlaceholder}
              className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">
              {t.timerLabel} ({t.timerSecondsUnit})
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {[60, 120, 180, 300].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTimerSeconds(preset)}
                  className={`px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-lg border transition-colors cursor-pointer ${
                    timerSeconds === preset
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {preset} {t.timerSecondsUnit}
                </button>
              ))}
              <input
                type="number"
                min={10}
                max={3600}
                value={timerSeconds}
                onChange={(e) => setTimerSeconds(Math.max(10, Math.min(3600, Number(e.target.value) || 120)))}
                className="w-24 h-9 px-2.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">{t.initialQuestionSection}</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.questionTextLabel}
              </label>
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                maxLength={VALIDATION_LIMITS.QUESTION_MAX}
                placeholder={t.questionTextPlaceholder}
                className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">
                  {t.optionsSectionLabel}
                </label>
                {options.length < VALIDATION_LIMITS.MAX_OPTIONS && (
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.addOptionBtn}</span>
                  </button>
                )}
              </div>

              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-7 h-7 flex items-center justify-center text-xs font-mono-tabular font-semibold text-slate-500 bg-slate-100 rounded-md shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    maxLength={VALIDATION_LIMITS.OPTION_MAX}
                    placeholder={`${t.optionPlaceholder} ${idx + 1}`}
                    className="flex-1 h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  />
                  {options.length > VALIDATION_LIMITS.MIN_OPTIONS && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={t.removeOption}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-700" role="alert">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {saving ? t.loading : t.createAndLaunch}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
