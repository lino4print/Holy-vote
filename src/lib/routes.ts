import { normalizeEventCode } from './validation';

export function toBrowserUrl(internalPath: string): string {
  if (!internalPath || internalPath === '/') return '/';
  if (internalPath === '/dashboard') return '/?page=dashboard';
  if (internalPath === '/vote') return '/?page=vote';

  const voteMatch = internalPath.match(/^\/vote\/([a-zA-Z0-9]+)\/?$/);
  if (voteMatch) {
    return `/?vote=${normalizeEventCode(voteMatch[1])}`;
  }

  const screenMatch = internalPath.match(/^\/screen\/(invite|results|clean)\/([a-zA-Z0-9]+)\/?$/);
  if (screenMatch) {
    return `/?screen=${screenMatch[1]}&code=${normalizeEventCode(screenMatch[2])}`;
  }

  return internalPath;
}

export function buildShareUrl(internalPath: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${toBrowserUrl(internalPath)}`;
}

export function fromBrowserLocation(pathname: string, search: string): string {
  const params = new URLSearchParams(search);

  const screen = params.get('screen');
  const code = params.get('code');
  if (
    (screen === 'invite' || screen === 'results' || screen === 'clean') &&
    code
  ) {
    return `/screen/${screen}/${normalizeEventCode(code)}`;
  }

  const voteCode = params.get('vote');
  if (voteCode) {
    return `/vote/${normalizeEventCode(voteCode)}`;
  }

  const page = params.get('page');
  if (page === 'dashboard') return '/dashboard';
  if (page === 'vote') return '/vote';

  if (code && (pathname === '/' || pathname === '')) {
    return `/vote/${normalizeEventCode(code)}`;
  }

  return pathname || '/';
}
