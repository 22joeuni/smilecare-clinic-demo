import React, { useEffect, useState } from 'react';
import { ButtonLink, FileButton, FileCard, Group, Header, TextField } from './kit';
import { Booking, cancelBooking, listMyBookings, signIn, signOut, signUp, useSession } from './db';
import { CLINIC } from './clinic';

export const STATUS_LABEL: Record<string, string> = {
    new: 'مستني تأكيد',
    confirmed: 'مؤكد',
    done: 'تم',
    cancelled: 'ملغي',
};

export function AccountPage() {
    const session = useSession();
    const [mode, setMode] = useState<'in' | 'up'>('in');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [note, setNote] = useState('');
    const [rows, setRows] = useState<Booking[] | null>(null);
    const [listError, setListError] = useState('');

    const token = session?.token ?? '';

    useEffect(() => {
        let alive = true;
        if (!session) {
            setRows(null);
            setListError('');
            return;
        }
        setRows(null);
        listMyBookings(session)
            .then((data) => {
                if (alive) setRows(data);
            })
            .catch((err) => {
                if (alive) {
                    setRows([]);
                    setListError(String(err?.message || err));
                }
            });
        return () => {
            alive = false;
        };
    }, [token]);

    const submit = async () => {
        setError('');
        setNote('');
        if (!email.trim() || !password) {
            setError('اكتب الإيميل وكلمة السر.');
            return;
        }
        setBusy(true);
        try {
            if (mode === 'in') {
                await signIn(email, password);
            } else {
                const result = await signUp(email, password);
                if (result.needsConfirm) {
                    setNote('اتعمل الحساب. افتح إيميلك وأكد الحساب، وبعدها ادخل من تاب الدخول.');
                    setMode('in');
                }
            }
        } catch (err: any) {
            setError(String(err?.message || err));
        } finally {
            setBusy(false);
        }
    };

    const cancel = async (id: string) => {
        if (!session) return;
        if (!window.confirm('متأكد إنك عايز تلغي الحجز؟')) return;
        try {
            await cancelBooking(session, id);
            setRows((old) => (old ? old.map((row) => (row.id === id ? { ...row, status: 'cancelled' } : row)) : old));
        } catch (err: any) {
            setListError(String(err?.message || err));
        }
    };

    return (
        <FileCard>
            <Header
                title="حسابك"
                fact={CLINIC.name}
                factKnown
                intro="ادخل بحسابك عشان حجزك يتحفظ في العيادة، وتشوف مواعيدك وتلغيها لو احتجت."
            />

            {!session ? (
                <>
                    <div className="tabs">
                        <button
                            type="button"
                            className={`file-button file-button--compact ${mode === 'in' ? 'file-button--primary' : 'file-button--secondary'}`}
                            onClick={() => {
                                setMode('in');
                                setError('');
                                setNote('');
                            }}
                        >
                            دخول
                        </button>
                        <button
                            type="button"
                            className={`file-button file-button--compact ${mode === 'up' ? 'file-button--primary' : 'file-button--secondary'}`}
                            onClick={() => {
                                setMode('up');
                                setError('');
                                setNote('');
                            }}
                        >
                            حساب جديد
                        </button>
                    </div>

                    <div className="form-stack">
                        <TextField label="الإيميل" value={email} onChange={setEmail} type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" />
                        <TextField
                            label="كلمة السر"
                            value={password}
                            onChange={setPassword}
                            type="password"
                            autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
                            placeholder="6 حروف على الأقل"
                        />
                        <FileButton variant="primary" onClick={submit} disabled={busy}>
                            {busy ? 'ثانية...' : mode === 'in' ? 'ادخل' : 'اعمل حساب'}
                        </FileButton>
                        {error ? <p className="form-error" role="alert">{error}</p> : null}
                        {note ? <p className="form-ok">{note}</p> : null}
                        <p className="form-note">
                            الحساب بيستخدم لتسجيل الحجز في العيادة بس. لو مش عايز تعمل حساب، تقدر تبعت الحجز على واتساب على طول من صفحة الموقع.
                        </p>
                    </div>
                </>
            ) : (
                <>
                    <div className="who">
                        <span className="bk-meta">داخل بحساب: {session.email}</span>
                        <FileButton variant="secondary" onClick={signOut}>
                            خروج
                        </FileButton>
                    </div>

                    <Group label="مواعيدي" heading="حجوزاتك">
                        {listError ? <p className="form-error">{listError}</p> : null}
                        {rows === null ? (
                            <p className="empty">بنجيب حجوزاتك...</p>
                        ) : rows.length === 0 ? (
                            <p className="empty">مفيش حجوزات لسه. احجز ميعادك من صفحة الموقع.</p>
                        ) : (
                            <div className="bk-list">
                                {rows.map((row) => (
                                    <article className="bk-card" key={row.id}>
                                        <div className="bk-head">
                                            <span className="bk-name">{row.service_name}</span>
                                            <span className={`status status--${row.status}`}>{STATUS_LABEL[row.status] ?? row.status}</span>
                                        </div>
                                        <p className="bk-meta">
                                            {row.day_label}، الساعة {row.slot}
                                            {row.price ? `، ${row.price}` : ''}
                                        </p>
                                        <div className="bk-actions">
                                            {row.status !== 'cancelled' ? (
                                                <FileButton variant="secondary" onClick={() => cancel(row.id)}>
                                                    ألغي الحجز
                                                </FileButton>
                                            ) : null}
                                            <ButtonLink href={`https://wa.me/${CLINIC.whatsapp}`} variant="secondary">
                                                كلّم العيادة
                                            </ButtonLink>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </Group>
                </>
            )}
        </FileCard>
    );
}
