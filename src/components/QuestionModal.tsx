import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Translations } from '../lib/i18n';
import { VALIDATION_LIMITS } from '../lib/validation';
import { createQuestion, updateQuestion } from '../services/votingService';
import { QuestionDoc } from '../types/voting';

interface QuestionModalProps {
  isOpen: boolean;
  eventCode: string;
  ownerId: string;
  editingQuestion: QuestionDoc | null;
  nextOrder: number;
  shouldSetActiveByDefault: boolean;
  t: Translations;
  onClose: () => void;
}

export function QuestionModal({
  isOpen,
  eventCode,
  ownerId,
  editingQuestion,
  nextOrder,
  shouldSetActiveByDefault,
  t,
  onClose,
}: QuestionModalProps) {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (editingQuestion) {
        setText(editingQuestion.text);
        setOptions(
          editingQuestion.optionLabels.length >= 2
            ? [...editingQuestion.optionLabels]
            : ['', '']
        );
      } else {
        setText('');
        setOptions(['', '']);
      }
      setError('');
    }
  }, [isOpen, editingQuestion]);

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
    const cleanText = text.trim();
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!cleanText) {
      setError(t.questionTextPlaceholder);
      return;
    }
    if (cleanOptions.length < VALIDATION_LIMITS.MIN_OPTIONS) {
      setError(t.minOptionsHint);
      return;
    }

    setSaving(true);
    setError('');
    try {
      if (editingQuestion) {
        await updateQuestion({
          eventCode,
          questionId: editingQuestion.id,
          text: cleanText,
          order: editingQuestion.order,
          existingOptionIds: editingQuestion.optionIds,
          existingOptionLabels: editingQuestion.optionLabels,
          newLabels: cleanOptions,
        });
      } else {
        await createQuestion({
          eventCode,
          ownerId,
          text: cleanText,
          order: nextOrder,
          options: cleanOptions,
          setAsActive: shouldSetActiveByDefault,
        });
      }
      onClose();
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
          <h2 className="text-lg font-semibold text-slate-900">
            {editingQuestion ? t.editQuestionModalTitle : t.createQuestionModalTitle}
          </h2>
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
              {t.questionTextLabel}
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={VALIDATION_LIMITS.QUESTION_MAX}
              placeholder={t.questionTextPlaceholder}
              required
              className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-800">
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
            <p className="text-xs text-slate-500">{t.minOptionsHint}</p>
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
              {saving ? t.loading : t.saveQuestion}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
