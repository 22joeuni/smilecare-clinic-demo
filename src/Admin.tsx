import React, { useEffect, useState } from 'react';
import { FileButton, FileCard, Group, Header, TextField } from './kit';
import { STATUS_LABEL } from './Account';
import { amIAdmin, Booking, listAllBookings, setBookingStatus, signIn, signOut, useSession } from './db';
import { CLINIC } from './clinic';

const STATUS_ORDER = ['new', 'confirmed', 'done', 'cancelled'];

function formatWhen(value: string): string {
    try {
        const date = new Date(value);
        return date.toLocaleString('ar-EG', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
    } catch {
        return value;
    }
}

export function AdminPage() {
    const session = useSession();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    const [rows, setRows] = useState<Booking[] | null>(null);
    const [listError, setListError] = useState('');
    const [filter, setFilter] = useState<'all' | 'new' | 'confirmed' | 'done' | 'cancelled'>('all');

    const token = session?.token ?? '';

    const load = async (who: NonNullable<typeof session>) => {
        setListError('');
        try {
            const data = await listAllBookings(who);
            setRows(data);
        } catch (err: any) {
            setRows([]);
            setListError(String(err?.message || err));
        }
    };

    useEffect(() => {
        let alive = true;
        if (!session) {
            setIsAdmin(null);
            setRows(null);
            return;
        }
        amIAdmin(session).then((ok) => {
            if (!alive) return;
            setIsAdmin(ok);
            if (ok) load(session);
        });
        return () => {
            alive = false;
        };
    }, [token]);

    const submit = async () => {
        setError('');
        if (!email.trim() || !password) {
            setError('اكتب الإيميل وكلمة السر.');
            return;
        }
        setBusy(true);
        try {
            await signIn(email, password);
        } catch (err: any) {
            setError(String(err?.message || err));
        } finally {
            setBusy(false);
        }
    };

    const change = async (id: string, status: string) => {
        if (!session) return;
        try {
            await setBookingStatus(session, id, status);
            setRows((old) => (old ? old.map((row) => (row.id === id ? { ...row, status } : row)) : old));
        } catch (err: any) {
            setListError(String(err?.message || err));
        }
    };

    const shown = rows ? (filter === 'all' ? rows : rows.filter((row) => row.status === filter)) : null;
    const counts = rows
        ? STATUS_ORDER.reduce<Record<string, number>>((acc, key) => {
              acc[key] = rows.filter((row) => row.status === key).length;
              return acc;
          }, {})
        : null;

    return (
        <FileCard>
            <Header
                title="لوحة العيادة"
                fact={CLINIC.name}
                factKnown
                intro="كل الحجوزات اللي اتسجلت من الموقع، مع تغيير حالة كل حجز. الدخول بحساب الإدارة بس."
            />

            {!session ? (
                <div className="form-stack">
                    <TextField label="إيميل الإدارة" value={email} onChange={setEmail} type="email" inputMode="email" autoComplete="username" placeholder="name@example.com" />
                    <TextField label="كلمة السر" value={password} onChange={setPassword} type="password" autoComplete="current-password" placeholder="كلمة سر الحساب" />
                    <FileButton variant="primary" onClick={submit} disabled={busy}>
                        {busy ? 'ثانية...' : 'ادخل للوحة'}
                    </FileButton>
                    {error ? <p className="form-error" role="alert">{error}</p> : null}
                    <p className="form-note">
                        حساب الإدارة هو حساب Supabase بإيميل موجود في جدول إدارة العيادة. لو مش عندك حساب، اعمله من صفحة «حسابي» بنفس الإيميل.
                    </p>
                </div>
            ) : (
                <>
                    <div className="who">
                        <span className="bk-meta">داخل بحساب: {session.email}</span>
                        <div className="bk-actions" style={{ marginTop: 0 }}>
                            <FileButton variant="secondary" onClick={() => load(session)}>
                                حدّث
                            </FileButton>
                            <FileButton variant="secondary" onClick={signOut}>
                                خروج
                            </FileButton>
                        </div>
                    </div>

                    {isAdmin === null ? <p className="empty">بنتأكد من صلاحية الحساب...</p> : null}

                    {isAdmin === false ? (
                        <p className="form-error">
                            الحساب ده مش من إدارة العيادة، فمش بيشوف الحجوزات. سجّل خروج وادخل بإيميل الإدارة.
                        </p>
                    ) : null}

                    {isAdmin ? (
                        <Group label="الحجوزات" heading={counts ? `${rows?.length ?? 0} حجز` : 'الحجوزات'}>
                            {listError ? <p className="form-error">{listError}</p> : null}

                            <div className="tabs">
                                <button
                                    type="button"
                                    className={`file-button file-button--compact ${filter === 'all' ? 'file-button--primary' : 'file-button--secondary'}`}
                                    onClick={() => setFilter('all')}
                                >
                                    الكل {rows ? rows.length : ''}
                                </button>
                                {STATUS_ORDER.map((key) => (
                                    <button
                                        key={key}
                                        type="button"
                                        className={`file-button file-button--compact ${filter === key ? 'file-button--primary' : 'file-button--secondary'}`}
                                        onClick={() => setFilter(key as typeof filter)}
                                    >
                                        {STATUS_LABEL[key]} {counts ? counts[key] : ''}
                                    </button>
                                ))}
                            </div>

                            {shown === null ? (
                                <p className="empty">بنجيب الحجوزات...</p>
                            ) : shown.length === 0 ? (
                                <p className="empty">مفيش حجوزات في القسم ده.</p>
                            ) : (
                                <div className="bk-list">
                                    {shown.map((row) => (
                                        <article className="bk-card" key={row.id}>
                                            <div className="bk-head">
                                                <span className="bk-name">{row.patient_name}</span>
                                                <span className={`status status--${row.status}`}>{STATUS_LABEL[row.status] ?? row.status}</span>
                                            </div>
                                            <p className="bk-meta">
                                                <a href={`tel:${row.phone}`}>{row.phone}</a>
                                                {' · '}
                                                {row.service_name}
                                                {row.price ? ` (${row.price})` : ''}
                                            </p>
                                            <p className="bk-meta">
                                                {row.day_label}، الساعة {row.slot}
                                            </p>
                                            <p className="bk-meta">اتسجل: {formatWhen(row.created_at)}</p>
                                            <div className="bk-actions">
                                                {row.status !== 'confirmed' ? (
                                                    <FileButton variant="secondary" onClick={() => change(row.id, 'confirmed')}>
                                                        تأكيد
                                                    </FileButton>
                                                ) : null}
                                                {row.status !== 'done' ? (
                                                    <FileButton variant="secondary" onClick={() => change(row.id, 'done')}>
                                                        تم
                                                    </FileButton>
                                                ) : null}
                                                {row.status !== 'cancelled' ? (
                                                    <FileButton variant="secondary" onClick={() => change(row.id, 'cancelled')}>
                                                        إلغاء
                                                    </FileButton>
                                                ) : null}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </Group>
                    ) : null}
                </>
            )}
        </FileCard>
    );
}
