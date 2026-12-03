import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AudienceVotePage } from './components/AudienceVotePage';
import { CreateEventModal } from './components/CreateEventModal';
import { Dashboard } from './components/Dashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { ScreenMode, StageScreens } from './components/StageScreens';
import { auth, googleProvider } from './lib/firebase';
import { translations } from './lib/i18n';
import { fromBrowserLocation, toBrowserUrl } from './lib/routes';
import { subscribeToOrganizerEvents } from './services/votingService';
import { EventDoc, Language } from './types/voting';

const LANG_STORAGE_KEY = 'sawtna_lang_v1';
const SELECTED_EVENT_KEY = 'sawtna_selected_event_v1';

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'ar';
}

function getInitialPath(): string {
  return fromBrowserLocation(window.location.pathname, window.location.search);
}

function AppContent({
  lang,
  onToggleLang,
}: {
  lang: Language;
  onToggleLang: () => void;
}) {
  const t = translations[lang];

  const [route, setRoute] = useState<string>(getInitialPath);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [events, setEvents] = useState<EventDoc[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [selectedCode, setSelectedCode] = useState<string>(() => {
    try {
      return localStorage.getItem(SELECTED_EVENT_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  const navigate = useCallback((internalPath: string) => {
    const browserUrl = toBrowserUrl(internalPath);
    const currentBrowserUrl = `${window.location.pathname}${window.location.search}`;
    if (currentBrowserUrl !== browserUrl) {
      window.history.pushState({}, '', browserUrl);
    }
    setRoute(internalPath);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    function onPopState() {
      setRoute(fromBrowserLocation(window.location.pathname, window.location.search));
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setEvents([]);
      setLoadingEvents(false);
      return;
    }

    setLoadingEvents(true);
    const unsub = subscribeToOrganizerEvents(
      user.uid,
      (list) => {
        setEvents(list);
        setLoadingEvents(false);
        if (list.length > 0) {
          setSelectedCode((prev) =>
            prev && list.some((e) => e.code === prev) ? prev : list[0].code
          );
        }
      },
      (err) => {
        setLoadingEvents(false);
        setAsyncError(err);
      }
    );

    return () => unsub();
  }, [authReady, user]);

  function handleSelectEvent(code: string) {
    setSelectedCode(code);
    try {
      localStorage.setItem(SELECTED_EVENT_KEY, code);
    } catch {
      // Ignore storage errors
    }
  }

  async function handleSignIn() {
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      if (route === '/') {
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setAuthError(
          lang === 'ar'
            ? `هذا النطاق (${host}) غير مضاف في النطاقات المصرح بها في Firebase Authentication.`
            : `Domain (${host}) is not listed in Firebase Authentication Authorized Domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          lang === 'ar'
            ? 'تم حظر نافذة تسجيل الدخول المنبثقة. يرجى السماح بالنوافذ المنبثقة لهذا الموقع.'
            : 'Sign-in popup was blocked by the browser. Please allow popups for this site.'
        );
      } else if (code !== 'auth/popup-closed-by-user') {
        setAuthError(
          lang === 'ar'
            ? 'تعذر إتمام تسجيل الدخول بحساب Google. حاول مرة أخرى.'
            : 'Could not complete Google Sign-In. Please try again.'
        );
      }
      console.error('Google Sign-In failed:', err);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    if (route.startsWith('/dashboard')) {
      navigate('/');
    }
  }

  // Route matching
  const screenMatch = route.match(/^\/screen\/(invite|results|clean)\/([a-zA-Z0-9]+)\/?$/);
  if (screenMatch) {
    const mode = screenMatch[1] as ScreenMode;
    const code = screenMatch[2];
    return (
      <StageScreens
        mode={mode}
        code={code}
        lang={lang}
        t={t}
        onNavigate={navigate}
        onError={setAsyncError}
      />
    );
  }

  const voteMatch = route.match(/^\/vote(?:\/([a-zA-Z0-9]+))?\/?$/);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        lang={lang}
        t={t}
        user={user}
        currentRoute={route}
        onNavigate={navigate}
        onToggleLang={onToggleLang}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authError && (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl flex items-center justify-between gap-4 text-sm">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError('')}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 cursor-pointer whitespace-nowrap"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {voteMatch ? (
          <AudienceVotePage
            initialCode={voteMatch[1]}
            lang={lang}
            t={t}
            onNavigate={navigate}
            onError={setAsyncError}
          />
        ) : route.startsWith('/dashboard') ? (
          !authReady ? (
            <div className="max-w-5xl mx-auto px-4 py-12">
              <div className="h-32 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : user ? (
            <Dashboard
              events={events}
              selectedCode={selectedCode}
              ownerId={user.uid}
              t={t}
              loadingEvents={loadingEvents}
              onSelectEvent={handleSelectEvent}
              onOpenCreateEvent={() => setCreateEventOpen(true)}
              onNavigate={navigate}
              onError={setAsyncError}
            />
          ) : (
            <LandingPage
              lang={lang}
              t={t}
              user={null}
              authLoading={authLoading}
              onSignIn={handleSignIn}
              onNavigate={navigate}
              onOpenCreateEvent={() => setCreateEventOpen(true)}
            />
          )
        ) : (
          <LandingPage
            lang={lang}
            t={t}
            user={user}
            authLoading={authLoading}
            onSignIn={handleSignIn}
            onNavigate={navigate}
            onOpenCreateEvent={() => setCreateEventOpen(true)}
          />
        )}
      </div>

      {user && (
        <CreateEventModal
          isOpen={createEventOpen}
          ownerId={user.uid}
          t={t}
          onClose={() => setCreateEventOpen(false)}
          onCreated={(code) => {
            setCreateEventOpen(false);
            handleSelectEvent(code);
            navigate('/dashboard');
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  function toggleLang() {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }

  return (
    <ErrorBoundary lang={lang}>
      <AppContent lang={lang} onToggleLang={toggleLang} />
    </ErrorBoundary>
  );
}
