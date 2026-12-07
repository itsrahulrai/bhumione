const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export function getTokens(): AuthTokens | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('bhumione_tokens');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    return null;
  }
}

export function setTokens(tokens: AuthTokens | null) {
  if (typeof window === 'undefined') return;
  if (!tokens) {
    localStorage.removeItem('bhumione_tokens');
    localStorage.removeItem('bhumione_user');
    return;
  }
  localStorage.setItem('bhumione_tokens', JSON.stringify(tokens));
}

async function tryRefreshToken(): Promise<string | null> {
  const tokens = getTokens();
  if (!tokens?.refreshToken) return null;

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
  });

  if (!res.ok) {
    setTokens(null);
    return null;
  }

  const json = await res.json();
  if (json?.data?.accessToken) {
    setTokens(json.data);
    return json.data.accessToken;
  }
  return null;
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const tokens = getTokens();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (tokens?.accessToken) {
    headers.set('Authorization', `Bearer ${tokens.accessToken}`);
  }

  let res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (res.status === 401 && tokens?.refreshToken) {
    const newAccess = await tryRefreshToken();
    if (newAccess) {
      headers.set('Authorization', `Bearer ${newAccess}`);
      res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    }
  }

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || 'Request failed');
  }

  return json.data as T;
}
