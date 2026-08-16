import { User, AuditRecord, FBACaseContext, PaymentVerificationRequest } from '../types';

const TOKEN_KEY = 'fba_auth_token';
const USER_KEY = 'fba_auth_user';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuth(token: string, user: User) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (err) {
    console.error('Failed to store auth:', err);
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredAuth() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch (err) {
    console.error('Failed to clear auth:', err);
  }
}

// Authenticated fetch wrapper
export async function authFetch(endpoint: string, options: RequestInit = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

// Authentication API
export async function apiSignUp(payload: { name: string; email: string; password: string; confirmPassword: string }) {
  const data = await authFetch('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (data.token && data.user) {
    setStoredAuth(data.token, data.user);
  }
  return data;
}

export async function apiLogIn(payload: { email: string; password: string }) {
  const data = await authFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (data.token && data.user) {
    setStoredAuth(data.token, data.user);
  }
  return data;
}

export async function apiGetMe(): Promise<User | null> {
  try {
    const data = await authFetch('/api/auth/me');
    if (data.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      return data.user;
    }
    return null;
  } catch {
    clearStoredAuth();
    return null;
  }
}

export async function apiForgotPassword(email: string) {
  return await authFetch('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

// Audits API
export async function apiGetAudits(): Promise<AuditRecord[]> {
  const data = await authFetch('/api/audits');
  return data.audits || [];
}

export async function apiCreateAudit(caseContext: FBACaseContext): Promise<AuditRecord> {
  const data = await authFetch('/api/audits', {
    method: 'POST',
    body: JSON.stringify({
      asin: caseContext.asin,
      marketplace: caseContext.marketplace,
      category: caseContext.category,
      customerProblem: caseContext.customerProblem,
      sellerContext: {
        launchDateEstimated: caseContext.launchDateEstimated,
        sellerUnitsPerMonth: caseContext.sellerUnitsPerMonth,
        sellerReviewCount: caseContext.sellerReviewCount,
        sellerRating: caseContext.sellerRating,
        competitorReviewCount: caseContext.competitorReviewCount,
        competitorRating: caseContext.competitorRating,
        price: caseContext.price,
        isBrandRegistered: caseContext.isBrandRegistered,
      },
    }),
  });
  return data.audit;
}

export async function apiGetAuditById(auditId: string): Promise<AuditRecord> {
  const data = await authFetch(`/api/audits/${auditId}`);
  return data.audit;
}

// Payment API
export async function apiCreatePaymentIntent(auditId: string) {
  return await authFetch('/api/payment/create-intent', {
    method: 'POST',
    body: JSON.stringify({ auditId }),
  });
}

export async function apiVerifyTransaction(payload: PaymentVerificationRequest) {
  return await authFetch('/api/payment/verify-transaction', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiSandboxPay(payload: { auditId: string; method: string; phoneNumber?: string }) {
  return await authFetch('/api/payment/sandbox-pay', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
