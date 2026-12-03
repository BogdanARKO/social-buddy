const AUTH_COOKIE_NAME = 'social_buddy_user';
const DISPLAY_COOKIE_NAME = 'social_buddy_display';

export type OAuthProvider = 'local' | 'google' | 'facebook' | 'email';

export interface AuthUser {
  username: string;
  displayName?: string;
  email?: string;
  provider: OAuthProvider;
  twoFactorEnabled?: boolean;
  maskedPhone?: string;
}

export function getAuthUser(): string | null {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie.split(';');
  for (const c of cookies) {
    const trimmed = c.trim();
    if (trimmed.startsWith(`${AUTH_COOKIE_NAME}=`)) {
      const val = trimmed.slice(AUTH_COOKIE_NAME.length + 1);
      try {
        const decoded = decodeURIComponent(val).trim();
        return decoded || null;
      } catch {
        return val.trim() || null;
      }
    }
  }
  return null;
}

export function getAuthDisplayName(): string | null {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie.split(';');
  for (const c of cookies) {
    const trimmed = c.trim();
    if (trimmed.startsWith(`${DISPLAY_COOKIE_NAME}=`)) {
      const val = trimmed.slice(DISPLAY_COOKIE_NAME.length + 1);
      try {
        const decoded = decodeURIComponent(val).trim();
        return decoded || null;
      } catch {
        return val.trim() || null;
      }
    }
  }
  return null;
}

export function setAuthCookie(username: string, displayName?: string): void {
  if (typeof document === 'undefined') return;
  const clean = username.trim();
  const maxAge = 60 * 60 * 24 * 30;
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(clean)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  if (displayName && displayName.trim()) {
    document.cookie = `${DISPLAY_COOKIE_NAME}=${encodeURIComponent(displayName.trim())}; path=/; max-age=${maxAge}; SameSite=Lax`;
  }
}

export function clearAuthCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  document.cookie = `${DISPLAY_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) {
      const localUser = getAuthUser();
      return localUser ? { username: localUser, displayName: getAuthDisplayName() || undefined, provider: 'email' } : null;
    }
    const data = (await res.json()) as { ok?: boolean; user?: AuthUser | null };
    if (data.user?.username) {
      setAuthCookie(data.user.username, data.user.displayName);
      return data.user;
    }
    clearAuthCookie();
    return null;
  } catch {
    const localUser = getAuthUser();
    return localUser ? { username: localUser, displayName: getAuthDisplayName() || undefined, provider: 'email' } : null;
  }
}

export async function registerStart(
  email: string,
  password: string,
): Promise<{ ok: boolean; email?: string; sentExternally?: boolean; devPreviewCode?: string; error?: string }> {
  try {
    const res = await fetch('/api/auth/register-start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    return (await res.json()) as {
      ok: boolean;
      email?: string;
      sentExternally?: boolean;
      devPreviewCode?: string;
      error?: string;
    };
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function verifyRegistrationEmail(
  email: string,
  code: string,
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, code }),
    });
    const data = (await res.json()) as { ok: boolean; user?: AuthUser; error?: string };
    if (res.ok && data.ok && data.user) {
      setAuthCookie(data.user.username, data.user.displayName);
    }
    return data;
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function saveUserNickname(
  nickname: string,
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/set-nickname', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ nickname }),
    });
    const data = (await res.json()) as { ok: boolean; user?: AuthUser; error?: string };
    if (res.ok && data.ok && data.user) {
      setAuthCookie(data.user.username, data.user.displayName);
    }
    return data;
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function loginStart(
  email: string,
  password: string,
): Promise<{
  ok: boolean;
  requires2FA?: boolean;
  user?: AuthUser;
  email?: string;
  maskedPhone?: string;
  sentExternally?: boolean;
  devPreviewCode?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/auth/login-start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      requires2FA?: boolean;
      user?: AuthUser;
      email?: string;
      maskedPhone?: string;
      sentExternally?: boolean;
      devPreviewCode?: string;
      error?: string;
    };
    if (res.ok && data.ok && !data.requires2FA && data.user) {
      setAuthCookie(data.user.username, data.user.displayName);
    }
    return data;
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function enableTwoFactor(
  countryCode: string,
  phone: string,
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/enable-2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ countryCode, phone }),
    });
    return (await res.json()) as { ok: boolean; user?: AuthUser; error?: string };
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function disableTwoFactor(): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/disable-2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({}),
    });
    return (await res.json()) as { ok: boolean; user?: AuthUser; error?: string };
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function verifyLogin2FA(
  email: string,
  phone: string,
  code: string,
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/login-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, phone, code }),
    });
    const data = (await res.json()) as { ok: boolean; user?: AuthUser; error?: string };
    if (res.ok && data.ok && data.user) {
      setAuthCookie(data.user.username, data.user.displayName);
    }
    return data;
  } catch {
    return { ok: false, error: 'Server unreachable. Please try again.' };
  }
}

export async function serverLogout(): Promise<void> {
  clearAuthCookie();
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // ignore network errors on logout
  }
}
