import React, { useState } from 'react';

type Variant = 'primary' | 'secondary';

export function FileCard({ lang = 'ar', dir = 'rtl', children }: { lang?: string; dir?: 'rtl' | 'ltr'; children: React.ReactNode }) {
    return (
        <main className="file-card" lang={lang} dir={dir}>
            {children}
        </main>
    );
}

export function Header({ title, fact, intro }: { title: string; fact?: string; factKnown?: boolean; intro?: string }) {
    return (
        <header className="dc-header">
            <h1 className="file-title">{title}</h1>
            {fact ? <p className="dc-header-fact">{fact}</p> : null}
            {intro ? <p className="dc-header-intro">{intro}</p> : null}
        </header>
    );
}

export function Group({ label, heading, children }: { label: string; heading?: string; children: React.ReactNode }) {
    return (
        <section className="dc-group">
            <p className="file-group-label">{label}</p>
            {heading ? <h2 className="file-group-heading">{heading}</h2> : null}
            {children}
        </section>
    );
}

export function Facts({ items }: { items: { label: string; value: string }[] }) {
    return (
        <dl className="file-facts">
            {items.map((item) => (
                <div className="file-fact" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function Rows({ children }: { children: React.ReactNode }) {
    return <div className="file-rows">{children}</div>;
}

export function Row({ name, detail, value, valueKnown }: { name: string; detail?: string; value: string; valueKnown?: boolean }) {
    return (
        <div className="file-row">
            <div className="file-row-main">
                <span className="file-row-name">{name}</span>
                {detail ? <span className="file-row-detail">{detail}</span> : null}
            </div>
            <span className={valueKnown ? 'file-row-value file-row-value--known' : 'file-row-value'}>{value}</span>
        </div>
    );
}

export function Text({ children }: { children: React.ReactNode }) {
    return <div className="file-text">{children}</div>;
}

export function Paragraph({ children }: { children: React.ReactNode }) {
    return <p>{children}</p>;
}

export function Bullets({ items }: { items: string[] }) {
    return (
        <ul className="file-bullets">
            {items.map((item) => (
                <li key={item}>{item}</li>
            ))}
        </ul>
    );
}

export function Callout({ title, tone, children }: { title: string; tone?: string; children: React.ReactNode }) {
    return (
        <aside className={tone === 'note' ? 'file-callout file-callout--note' : 'file-callout'}>
            <p className="file-callout-title">{title}</p>
            <p className="file-callout-body">{children}</p>
        </aside>
    );
}

export function Closing({ children }: { children: React.ReactNode }) {
    return <footer className="file-closing">{children}</footer>;
}

export function ButtonLink({ href, variant = 'primary', children }: { href: string; variant?: Variant; children: React.ReactNode }) {
    const external = /^https?:/i.test(href);
    return (
        <a
            className={`file-button file-button--${variant}`}
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
            <span>{children}</span>
            {external ? <span className="file-button-arrow" aria-hidden="true">↗</span> : null}
        </a>
    );
}

export function FileButton({ variant = 'primary', onClick, disabled, children }: {
    variant?: Variant;
    onClick?: () => void;
    disabled?: boolean;
    children: React.ReactNode;
}) {
    return (
        <button type="button" className={`file-button file-button--${variant}`} onClick={onClick} disabled={disabled}>
            {children}
        </button>
    );
}

export function TextField({ label, value, onChange, placeholder, type = 'text', inputMode, autoComplete }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    inputMode?: 'text' | 'tel' | 'email' | 'numeric';
    autoComplete?: string;
}) {
    const id = React.useId();
    return (
        <label className="file-control" htmlFor={id}>
            <span className="file-control-label">{label}</span>
            <input
                id={id}
                className="file-field"
                type={type}
                value={value}
                placeholder={placeholder}
                inputMode={inputMode}
                autoComplete={autoComplete}
                onChange={(event) => onChange(event.target.value)}
            />
        </label>
    );
}

export function ChoiceRow({ label, options, value, onChange }: {
    label: string;
    options: { value: string; label: string; unavailable?: boolean }[];
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="file-control">
            <span className="file-control-label">{label}</span>
            <div className="file-choice-row" role="group" aria-label={label}>
                {options.map((option) => {
                    const selected = option.value === value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            disabled={option.unavailable}
                            className={`file-choice${selected ? ' file-choice--on' : ''}${option.unavailable ? ' file-choice--off' : ''}`}
                            onClick={() => {
                                if (!option.unavailable) onChange(option.value);
                            }}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export function CopyButton({ text, label, variant = 'secondary', compact }: {
    text: string;
    label: string;
    variant?: Variant;
    compact?: boolean;
}) {
    const [done, setDone] = useState(false);

    const copy = async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                const area = document.createElement('textarea');
                area.value = text;
                area.setAttribute('readonly', '');
                area.style.position = 'fixed';
                area.style.opacity = '0';
                document.body.appendChild(area);
                area.select();
                document.execCommand('copy');
                document.body.removeChild(area);
            }
            setDone(true);
            window.setTimeout(() => setDone(false), 2200);
        } catch {
            setDone(false);
        }
    };

    return (
        <button type="button" className={`file-button file-button--${variant}${compact ? ' file-button--compact' : ''}`} onClick={copy}>
            {done ? 'اتنسخ ✓' : label}
        </button>
    );
}
