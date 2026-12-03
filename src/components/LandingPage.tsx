import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, ArrowRight, BarChart3, Monitor, QrCode, Smartphone } from 'lucide-react';
import { Translations } from '../lib/i18n';
import { checkEventExists } from '../services/votingService';
import { isValidEventCode, normalizeEventCode } from '../lib/validation';
import { Language } from '../types/voting';

interface LandingPageProps {
  lang: Language;
  t: Translations;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => Promise<void>;
  onNavigate: (path: string) => void;
  onOpenCreateEvent: () => void;
}

export function LandingPage({
  lang,
  t,
  user,
  authLoading,
  onSignIn,
  onNavigate,
  onOpenCreateEvent,
}: LandingPageProps) {
  const [pinInput, setPinInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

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

  async function handleOrganizerAction() {
    if (user) {
      onOpenCreateEvent();
    } else {
      await onSignIn();
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      {/* Hero Header */}
      <section className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight text-balance mb-4">
          {t.heroTitle}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          {t.heroSubtitle}
        </p>
      </section>

      {/* Dual Entry Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch mb-16">
        {/* Audience Join Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-700 mb-3">
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>{t.navJoin}</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              {t.audienceCardTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {t.audienceCardDesc}
            </p>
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
              className="w-full h-12 px-4 text-center font-mono-tabular text-lg tracking-widest uppercase bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 placeholder:text-sm placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
            {joinError && (
              <p className="text-xs font-medium text-rose-700" role="alert">
                {joinError}
              </p>
            )}
            <button
              type="submit"
              disabled={joining}
              className="w-full h-12 px-5 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{joining ? t.loading : t.joinRoomBtn}</span>
              <ArrowIcon className="w-4 h-4 shrink-0" />
            </button>
          </form>
        </div>

        {/* Organizer Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-300 mb-3">
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>{t.navDashboard}</span>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.organizerCardTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              {t.organizerCardDesc}
            </p>
          </div>

          <div className="space-y-3">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('/dashboard')}
                  className="w-full h-12 px-5 flex items-center justify-center gap-2 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.goToDashboard}</span>
                  <ArrowIcon className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={handleOrganizerAction}
                  className="w-full h-11 px-5 text-sm font-medium text-slate-200 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.createNewEventBtn}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleOrganizerAction}
                className="w-full h-12 px-5 flex items-center justify-center gap-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{t.signInGoogle}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Clean Capabilities Row */}
      <section className="pt-8 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 text-slate-900 font-semibold mb-1.5">
            <QrCode className="w-4 h-4 text-indigo-700 shrink-0" />
            <h3>{t.featureZeroTitle}</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">{t.featureZeroDesc}</p>
        </div>
        <div>
          <div className="flex items-center gap-2 text-slate-900 font-semibold mb-1.5">
            <Monitor className="w-4 h-4 text-indigo-700 shrink-0" />
            <h3>{t.featureScreensTitle}</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">{t.featureScreensDesc}</p>
        </div>
        <div>
          <div className="flex items-center gap-2 text-slate-900 font-semibold mb-1.5">
            <BarChart3 className="w-4 h-4 text-indigo-700 shrink-0" />
            <h3>{t.featureLiveTitle}</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">{t.featureLiveDesc}</p>
        </div>
      </section>
    </main>
  );
}
