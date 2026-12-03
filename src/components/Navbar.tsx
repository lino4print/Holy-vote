import { User } from 'firebase/auth';
import { Translations } from '../lib/i18n';
import { Language } from '../types/voting';

interface NavbarProps {
  lang: Language;
  t: Translations;
  user: User | null;
  currentRoute: string;
  onNavigate: (path: string) => void;
  onToggleLang: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Navbar({
  lang,
  t,
  user,
  currentRoute,
  onNavigate,
  onToggleLang,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="text-xl font-bold tracking-tight text-slate-900 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.brandName}
        </button>

        {/* Zone 2: Concise Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRoute === '/' ? 'text-slate-900 underline underline-offset-8 decoration-indigo-600 decoration-2' : ''
            }`}
          >
            {t.navHome}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/vote')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRoute.startsWith('/vote')
                ? 'text-slate-900 underline underline-offset-8 decoration-indigo-600 decoration-2'
                : ''
            }`}
          >
            {t.navJoin}
          </button>
          {user && (
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentRoute.startsWith('/dashboard')
                  ? 'text-slate-900 underline underline-offset-8 decoration-indigo-600 decoration-2'
                  : ''
              }`}
            >
              {t.navDashboard}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLang}
            className="text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="md:hidden px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
          {user ? (
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline text-sm text-slate-600 truncate max-w-[160px]">
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.signOut}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.signInGoogle}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
