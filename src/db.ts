// الاتصال بـ Supabase. المفتاح publishable و آمن إنه يبقى في الصفحة،
// و الصلاحيات بتتحدد بـ Row Level Security على الجداول.

import { useSyncExternalStore } from 'react';

export const SUPA = {
    url: 'https://bnzmqkizjbykkrrhldpz.supabase.co',
    key: 'sb_publishable_CQCg1nv6BK5lTBYfc-qSQw_reS4zobF',
};

const base = SUPA.url.replace(/\/$/, '');
const STORE = 'smilecare.session';

export type Session = { token: string; refresh: string | null; email: string };

function readStore(): Session | null {
    try {
        const raw = window.localStorage.getItem(STORE);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed.token !== 'string') return null;
        return { token: parsed.token, refresh: parsed.refresh ?? null, email: parsed.email ?? '' };
    } catch {
        return null;
    }
}

let current: Session | null = readStore();
const listeners = new Set<() => void>();

export function getSession(): Session | null {
    return current;
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function setSession(next: Session | null) {
    current = next;
    try {
        if (next) window.localStorage.setItem(STORE, JSON.stringify(next));
        else window.localStorage.removeItem(STORE);
    } catch {
        /* التخزين مقفول: الجلسة بتفضل في الذاكرة بس */
    }
    listeners.forEach((listener) => listener());
}

export const useSession = () => useSyncExternalStore(subscribe, getSession, getSession);

const rest = (path: string, query: Record<string, string> = {}) => {
    const search = new URLSearchParams(query).toString();
    return `${base}/rest/v1/${path}${search ? `?${search}` : ''}`;
};

function headers(token?: string | null, extra: Record<string, string> = {}) {
    return {
        apikey: SUPA.key,
        Authorization: `Bearer ${token || SUPA.key}`,
        'Content-Type': 'application/json',
        ...extra,
    };
}

const AR: [RegExp, string][] = [
    [/invalid login credentials/i, 'الإيميل أو كلمة السر مش مظبوط.'],
    [/email not confirmed/i, 'الحساب لسه مش متأكد. افتح الإيميل وأكد الحساب الأول.'],
    [/already registered|already been registered/i, 'الإيميل ده متسجل قبل كده. ادخل بيه من تاب الدخول.'],
    [/password should be at least/i, 'كلمة السر لازم 6 حروف على الأقل.'],
    [/unable to validate email|invalid email/i, 'اكتب إيميل صحيح.'],
    [/signups not allowed|signup is disabled/i, 'التسجيل مقفول في المشروع ده.'],
];

function arabic(message: string): string {
    const text = String(message || '');
    for (const [pattern, replacement] of AR) {
        if (pattern.test(text)) return replacement;
    }
    return text.slice(0, 180) || 'حصل خطأ، جرّب تاني.';
}

async function refreshSession(): Promise<Session | null> {
    const refresh = current?.refresh;
    if (!refresh) return null;
    try {
        const response = await fetch(`${base}/auth/v1/token?grant_type=refresh_token`, {
            method: 'POST',
            headers: { apikey: SUPA.key, 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refresh }),
        });
        const body = await response.json().catch(() => null);
        if (!response.ok || !body?.access_token) {
            setSession(null);
            return null;
        }
        const next: Session = {
            token: body.access_token,
            refresh: body.refresh_token ?? refresh,
            email: body.user?.email ?? current?.email ?? '',
        };
        setSession(next);
        return next;
    } catch {
        return null;
    }
}

async function request(url: string, init: RequestInit, token?: string | null) {
    let response = await fetch(url, init);
    if (response.status === 401 && current?.refresh) {
        const refreshed = await refreshSession();
        if (refreshed) {
            const nextHeaders = new Headers(init.headers as HeadersInit);
            nextHeaders.set('Authorization', `Bearer ${refreshed.token}`);
            response = await fetch(url, { ...init, headers: nextHeaders });
        }
    }
    const text = await response.text();
    if (!response.ok) throw new Error(arabic(text));
    return text ? JSON.parse(text) : null;
}

// ---------- الحساب ----------
export async function signIn(email: string, password: string): Promise<Session> {
    const response = await fetch(`${base}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: SUPA.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.access_token) {
        throw new Error(arabic(body?.error_description || body?.msg || body?.error || ''));
    }
    const session: Session = {
        token: body.access_token,
        refresh: body.refresh_token ?? null,
        email: body.user?.email ?? email.trim(),
    };
    setSession(session);
    return session;
}

export async function signUp(email: string, password: string): Promise<{ needsConfirm: boolean }> {
    const response = await fetch(`${base}/auth/v1/signup`, {
        method: 'POST',
        headers: { apikey: SUPA.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(arabic(body?.msg || body?.error_description || body?.error || ''));
    if (body?.access_token) {
        setSession({
            token: body.access_token,
            refresh: body.refresh_token ?? null,
            email: body.user?.email ?? email.trim(),
        });
        return { needsConfirm: false };
    }
    return { needsConfirm: true };
}

export function signOut() {
    setSession(null);
}

function userIdFromToken(token: string): string | null {
    try {
        const payload = token.split('.')[1];
        const json = JSON.parse(decodeURIComponent(escape(window.atob(payload.replace(/-/g, '+').replace(/_/g, '/')))));
        return typeof json?.sub === 'string' ? json.sub : null;
    } catch {
        return null;
    }
}

// ---------- الحجوزات ----------
export type Booking = {
    id: string;
    patient_name: string;
    phone: string;
    service_key: string;
    service_name: string;
    price: string | null;
    day_label: string;
    booking_date: string | null;
    slot: string;
    status: string;
    created_at: string;
};

export type NewBooking = {
    patient_name: string;
    phone: string;
    service_key: string;
    service_name: string;
    price: string;
    day_label: string;
    booking_date: string;
    slot: string;
};

export async function createBooking(payload: NewBooking): Promise<boolean> {
    const session = current;
    if (!session) return false;
    const user_id = userIdFromToken(session.token);
    if (!user_id) return false;
    await request(
        rest('clinic_bookings'),
        {
            method: 'POST',
            headers: headers(session.token, { Prefer: 'return=minimal' }),
            body: JSON.stringify({ ...payload, user_id, status: 'new' }),
        },
        session.token,
    );
    return true;
}

export async function listMyBookings(session: Session): Promise<Booking[]> {
    const rows = await request(
        rest('clinic_bookings', { select: '*', order: 'created_at.desc', limit: '50' }),
        { headers: headers(session.token) },
        session.token,
    );
    return Array.isArray(rows) ? rows : [];
}

export async function cancelBooking(session: Session, id: string): Promise<void> {
    await request(
        rest('clinic_bookings', { id: `eq.${id}` }),
        { method: 'DELETE', headers: headers(session.token, { Prefer: 'return=minimal' }) },
        session.token,
    );
}

export async function listAllBookings(session: Session): Promise<Booking[]> {
    const rows = await request(
        rest('clinic_bookings', { select: '*', order: 'created_at.desc', limit: '100' }),
        { headers: headers(session.token) },
        session.token,
    );
    return Array.isArray(rows) ? rows : [];
}

export async function setBookingStatus(session: Session, id: string, status: string): Promise<void> {
    await request(
        rest('clinic_bookings', { id: `eq.${id}` }),
        {
            method: 'PATCH',
            headers: headers(session.token, { Prefer: 'return=minimal' }),
            body: JSON.stringify({ status }),
        },
        session.token,
    );
}

export async function amIAdmin(session: Session): Promise<boolean> {
    try {
        const result = await request(
            `${base}/rest/v1/rpc/clinic_is_admin`,
            { method: 'POST', headers: headers(session.token), body: '{}' },
            session.token,
        );
        return result === true;
    } catch {
        return false;
    }
}
