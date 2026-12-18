import React, { useMemo, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import {
    Bullets,
    ButtonLink,
    Callout,
    ChoiceRow,
    Closing,
    CopyButton,
    Facts,
    FileButton,
    FileCard,
    Group,
    Header,
    Paragraph,
    Row,
    Rows,
    Text,
    TextField,
} from './kit';
import { createBooking, useSession } from './db';
import { AccountPage } from './Account';
import { AdminPage } from './Admin';
import { CLINIC } from './clinic';
import clinicHero from './photos/clinic-hero.webp';
import doctorPhoto from './photos/clinic-doctor.webp';

type Service = { key: string; name: string; price: string; detail: string; short: string };

const SERVICES: Service[] = [
    {
        key: 'exam',
        name: 'فحص واستشارة',
        short: 'فحص واستشارة',
        price: '150 ج.م',
        detail: 'كشف كامل، وأشعة لو الحالة محتاجة، وخطة علاج مكتوبة بالسعر قبل ما نبدأ أي شغل.',
    },
    {
        key: 'cleaning',
        name: 'تنظيف الجير والتلميع',
        short: 'تنظيف جير',
        price: 'من 700 ج.م',
        detail: 'إزالة الجير والتصبغات السطحية وتلميع الأسنان. الجلسة بتاخد حوالي 45 دقيقة.',
    },
    {
        key: 'filling',
        name: 'حشو تجميلي',
        short: 'حشو تجميلي',
        price: 'من 800 ج.م',
        detail: 'حشو بلون السن للكسور والتسوس البسيط، وبيتعمل في جلسة واحدة.',
    },
    {
        key: 'root',
        name: 'علاج عصب',
        short: 'علاج عصب',
        price: 'من 2000 ج.م',
        detail: 'لما التسوس يوصل للعصب. بنشيل الالتهاب ونحافظ على السن بدل خلعه، على جلستين أو تلاتة.',
    },
    {
        key: 'extraction',
        name: 'خلع سن',
        short: 'خلع سن',
        price: 'من 600 ج.م',
        detail: 'خلع بسيط بتخدير موضعي. بنشرح العناية بعد الخلع وبنكتبلك التعليمات.',
    },
    {
        key: 'crown',
        name: 'تاج زيركون',
        short: 'تاج زيركون',
        price: 'من 4000 ج.م',
        detail: 'تغطية للسن الضعيف أو السن اللي اتعمل له عصب. المقاس والتركيب على جلستين.',
    },
    {
        key: 'whitening',
        name: 'تبييض بالعيادة',
        short: 'تبييض',
        price: 'من 3000 ج.م',
        detail: 'تبييض بجهاز في العيادة، جلسة واحدة حوالي ساعة. مش مناسب لكل الحالات، وبنقولك قبل ما تبدأ.',
    },
    {
        key: 'kids',
        name: 'أسنان أطفال',
        short: 'أسنان أطفال',
        price: 'من 350 ج.م',
        detail: 'كشف وعلاج للأطفال من 3 سنين، بجلسة هادية ووقت أطول للطفل.',
    },
];

const BEFORE_AFTER = [
    {
        title: 'تنظيف الجير',
        before: 'جير متجمّع عند اللثة، ولون مصفر عند خط اللثة.',
        after: 'سطح أنظف ولمعة طبيعية، واللثة بتبقى أهدى.',
    },
    {
        title: 'حشو تجميلي',
        before: 'سن مكسور من الحرف، أو تسوس ظاهر في الضرس.',
        after: 'السن بيرجع شكله طبيعي وبيشتغل في المضغ عادي.',
    },
    {
        title: 'تاج زيركون',
        before: 'سن ضعيف أو لونه اتغيّر بعد علاج العصب.',
        after: 'السن مغطى بلون قريب من أسنانك ومحمي من الكسر.',
    },
];

const REVIEWS = [
    {
        quote: 'دخلت وأنا خايف من الخلع، والدكتورة شرحتلي كل خطوة قبل ما نبدأ. الجلسة كانت أهدى من اللي كنت متوقعه.',
        name: 'أحمد س.',
        service: 'خلع سن',
    },
    {
        quote: 'أخدت ميعاد بكرة الصبح من الموقع في دقيقة، والاستقبال رد على الواتساب قبل ما أوصل العيادة.',
        name: 'منى ع.',
        service: 'تنظيف جير',
    },
    {
        quote: 'السعر اتقالي قبل ما نبدأ، ومفيش أي مفاجآت في الآخر. ده اللي خلاني أرجع تاني.',
        name: 'هالة ك.',
        service: 'حشو تجميلي',
    },
    {
        quote: 'بنتي 6 سنين وكانت خايفة، والطبيبة قعدت تلعب معاها الأول لحد ما ارتاحت. خلصنا من غير دموع.',
        name: 'مصطفى ر.',
        service: 'أسنان أطفال',
    },
];

const FAQ = [
    {
        q: 'محتاج أتصل عشان أحجز؟',
        a: 'لأ. املا الحجز فوق وهنفتحلك واتساب برسالة جاهزة فيها اسمك والخدمة والوقت. ابعت الرسالة والاستقبال بيرد عليك على نفس المحادثة.',
    },
    {
        q: 'الحجز بيبقى مؤكد إمتى؟',
        a: 'الحجز بيبقى مؤكد بعد ما الاستقبال يرد عليك على واتساب ويأكد الوقت. لو الوقت اتحجز قبلك، بنقترح عليك أقرب وقت تاني.',
    },
    {
        q: 'العلاج بيوجع؟',
        a: 'بنستخدم تخدير موضعي في أغلب الجلسات، وأغلب الناس بتحس بضغط بسيط مش ألم. قوللنا لو قلقان من الإبرة عشان نرتب الجلسة على راحتك.',
    },
    {
        q: 'بتقبلوا تأمين طبي؟',
        a: 'بنشتغل مع شركات تأمين طبي كتير. ابعتلنا اسم الشركة ورقم الكارت قبل الموعد، والاستقبال بيأكدلك التغطية ونسبة التحمل قبل الجلسة.',
    },
    {
        q: 'أقدر أدفع إزاي؟',
        a: 'كاش، أو فيزا وماستركارد، أو فودافون كاش وإنستاباي. التقسيط متاح لبعض العلاجات على 3 أو 6 شهور بعد موافقة شركة التقسيط.',
    },
    {
        q: 'من أي سن بيبدأ علاج الأطفال؟',
        a: 'من 3 سنين. أول زيارة بتكون كشف وتعريف بالعيادة، ومن غير أي علاج لو الطفل لسه قلقان.',
    },
    {
        q: 'ألغي أو أغيّر الميعاد؟',
        a: 'قبل 6 ساعات على الأقل على واتساب، عشان نفتح الوقت لحد تاني يستفيد بيه.',
    },
];

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const MORNING_SLOTS = ['10:00 ص', '11:30 ص', '1:00 م', '2:30 م', '4:00 م', '5:30 م', '7:00 م', '8:00 م'];
const FRIDAY_SLOTS = ['2:00 م', '3:30 م', '5:00 م', '6:30 م'];

function slotHour(slot: string): number {
    const [time, period] = slot.split(' ');
    const [h, m] = time.split(':').map(Number);
    let hour = h % 12;
    if (period === 'م') hour += 12;
    return hour + m / 60;
}

type Day = { key: string; weekday: string; dayNum: number; month: string; label: string; jsDay: number; slots: string[] };

function nextDays(count: number): Day[] {
    const today = new Date();
    return Array.from({ length: count }, (_, index) => {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index);
        const jsDay = date.getDay();
        const weekday = WEEKDAYS[jsDay];
        return {
            key: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
            weekday,
            dayNum: date.getDate(),
            month: MONTHS[date.getMonth()],
            label: index === 0 ? `النهارده ${date.getDate()}` : index === 1 ? `بكرة ${date.getDate()}` : `${weekday} ${date.getDate()}`,
            jsDay,
            slots: jsDay === 5 ? FRIDAY_SLOTS : MORNING_SLOTS,
        };
    });
}

function slotIsBusy(day: Day, dayIndex: number, slot: string, slotIndex: number): boolean {
    if ((dayIndex * 3 + slotIndex * 2) % 7 === 1) return true;
    if (dayIndex === 0 && slotHour(slot) < new Date().getHours() + 1.5) return true;
    return false;
}

function Booking() {
    const days = useMemo(() => nextDays(7), []);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [service, setService] = useState('');
    const [dayKey, setDayKey] = useState(days[0].key);
    const [slot, setSlot] = useState('');
    const [showErrors, setShowErrors] = useState(false);

    const dayIndex = Math.max(0, days.findIndex((day) => day.key === dayKey));
    const day = days[dayIndex];
    const chosenService = SERVICES.find((item) => item.key === service);
    const dayHours = day.jsDay === 5 ? ['2:00 م', '8:00 م'] : ['10:00 ص', '9:00 م'];

    const digits = phone.replace(/[^\d]/g, '');
    const nameError = name.trim().length < 2 ? 'اكتب اسمك، حرفين على الأقل.' : '';
    const phoneError = !/^01[0125]\d{8}$/.test(digits) ? 'رقم الموبايل 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.' : '';
    const serviceError = chosenService ? '' : 'اختار الخدمة اللي محتاجها.';
    const slotError = slot ? '' : 'اختار وقت من الأوقات المتاحة.';
    const valid = !nameError && !phoneError && !serviceError && !slotError;

    const session = useSession();
    const [phase, setPhase] = useState<'idle' | 'saving' | 'saved' | 'auth' | 'failed'>('idle');

    const isoDate = day.key
        .split('-')
        .map((part, index) => (index === 0 ? part : part.padStart(2, '0')))
        .join('-');

    const submit = async () => {
        if (!valid) {
            setShowErrors(true);
            return;
        }
        if (!session) {
            setPhase('auth');
            return;
        }
        setPhase('saving');
        try {
            await createBooking({
                patient_name: name.trim(),
                phone: digits,
                service_key: chosenService ? chosenService.key : '',
                service_name: chosenService ? chosenService.name : '',
                price: chosenService ? chosenService.price : '',
                day_label: `${day.weekday} ${day.dayNum} ${day.month}`,
                booking_date: isoDate,
                slot,
            });
            setPhase('saved');
        } catch {
            setPhase('failed');
        }
    };

    const message = [
        'حجز موعد في عيادة سمايل كير لطب الأسنان',
        `الاسم: ${name.trim()}`,
        `الموبايل: ${digits}`,
        `الخدمة: ${chosenService ? chosenService.name : ''}`,
        `اليوم: ${day.weekday} ${day.dayNum} ${day.month}`,
        `الوقت: ${slot}`,
    ].join('\n');

    const waHref = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(message)}`;

    const pickDay = (nextKey: string) => {
        setDayKey(nextKey);
        const nextDay = days.find((item) => item.key === nextKey);
        if (nextDay && slot && !nextDay.slots.includes(slot)) setSlot('');
    };

    return (
        <div className="dc-form">
            <p className="dc-form-intro">اختار الخدمة واليوم والوقت. هنفتحلك واتساب برسالة جاهزة فيها التفاصيل، تبعتلها والاستقبال يأكدلك الميعاد.</p>

            <div className="dc-field">
                <TextField label="الاسم" value={name} onChange={setName} placeholder="مثال: سارة محمد" autoComplete="name" />
                {showErrors && nameError ? <span className="dc-error" role="alert">{nameError}</span> : null}
            </div>

            <div className="dc-field">
                <TextField label="الموبايل (واتساب)" value={phone} onChange={setPhone} placeholder="01xxxxxxxxx" type="tel" inputMode="tel" autoComplete="tel" />
                {showErrors && phoneError ? <span className="dc-error" role="alert">{phoneError}</span> : null}
            </div>

            <ChoiceRow
                label="الخدمة"
                options={SERVICES.map((item) => ({ value: item.key, label: item.short }))}
                value={service}
                onChange={setService}
            />
            {chosenService ? <p className="dc-hint">{chosenService.name}: {chosenService.price}</p> : null}
            {showErrors && serviceError ? <span className="dc-error" role="alert">{serviceError}</span> : null}

            <div className="dc-days">
                <ChoiceRow
                    label="اليوم"
                    options={days.map((item) => ({ value: item.key, label: item.label }))}
                    value={dayKey}
                    onChange={pickDay}
                />
            </div>

            <div className="dc-slots">
                <ChoiceRow
                    label="الوقت"
                    options={day.slots.map((item, index) => ({
                        value: item,
                        label: item,
                        unavailable: slotIsBusy(day, dayIndex, item, index),
                    }))}
                    value={slot}
                    onChange={setSlot}
                />
            </div>
            <p className="dc-hint">
                {`مواعيد ${day.weekday} ${day.dayNum} ${day.month} من ${dayHours[0]} لـ ${dayHours[1]}.`} الأوقات المشطوبة محجوزة.
            </p>
            {showErrors && slotError ? <span className="dc-error" role="alert">{slotError}</span> : null}

            <div className="dc-submit">
                {!valid ? (
                    <FileButton variant="primary" onClick={() => setShowErrors(true)}>كمّل البيانات وابعت</FileButton>
                ) : phase === 'saved' ? (
                    <ButtonLink href={waHref} variant="primary">افتح واتساب وابعت الحجز</ButtonLink>
                ) : (
                    <FileButton variant="primary" onClick={submit} disabled={phase === 'saving'}>
                        {phase === 'saving' ? 'بيتحفظ...' : 'أكّد الحجز'}
                    </FileButton>
                )}
            </div>

            {phase === 'auth' ? (
                <div className="dc-note">
                    <p>الحجز مش هيتحفظ في العيادة غير لما تدخل بحسابك. تقدر تدخل دلوقتي، أو تبعت الحجز على واتساب على طول.</p>
                    <div className="dc-actions">
                        <ButtonLink href="#/account" variant="primary">ادخل أو اعمل حساب</ButtonLink>
                        <ButtonLink href={waHref} variant="secondary">ابعت على واتساب على طول</ButtonLink>
                    </div>
                </div>
            ) : null}

            {phase === 'saved' ? (
                <p className="dc-hint">الحجز اتحفظ في العيادة. ابعت الرسالة على واتساب كمان عشان الاستقبال يأكدلك الميعاد.</p>
            ) : null}

            {phase === 'failed' ? (
                <p className="dc-error">الحجز مش اتحفظ. جرّب تاني، أو ابعت على واتساب على طول.</p>
            ) : null}

            {valid ? (
                <>
                    <div className="dc-message">
                        <span className="dc-message-label">الرسالة اللي هتتبعت</span>
                        {message}
                    </div>
                    <CopyButton text={message} label="انسخ تفاصيل الحجز" variant="secondary" compact />
                    {phase === 'failed' ? (
                        <div className="dc-actions">
                            <ButtonLink href={waHref} variant="secondary">افتح واتساب وابعت الحجز</ButtonLink>
                        </div>
                    ) : null}
                </>
            ) : (
                <p className="dc-hint">الحجز بيتبعت على واتساب العيادة، والرد بيوصلك في نفس المحادثة.</p>
            )}
        </div>
    );
}

function SectionNote({ children }: { children: React.ReactNode }) {
    return <p className="dc-note">{children}</p>;
}

function HomePage() {
    const today = new Date().getDay();

    return (
        <FileCard lang="ar" dir="rtl">
            <Header
                title={CLINIC.name}
                fact={CLINIC.area}
                factKnown
                intro="عيادة أسنان هادية في المعادي. بنشرح المشكلة والسعر قبل ما نبدأ، وبنمشي معاك خطوة بخطوة لحد ما تخلص."
            />

            <div className="dc-hero-actions">
                <ButtonLink href={`tel:${CLINIC.phone}`} variant="primary">اتصل بالعيادة</ButtonLink>
                <ButtonLink href={`https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent('مرحبا، عايز أحجز موعد في عيادة سمايل كير.')}`} variant="secondary">
                    واتساب العيادة
                </ButtonLink>
            </div>

            <figure className="dc-hero-photo">
                <img src={clinicHero} alt="استقبال العيادة: كنبة خضرا وخشب فاتح وشباك كبير بدخله نور النهار" />
                <figcaption>صورة توضيحية لشكل الاستقبال.</figcaption>
            </figure>

            <Group label="معلومات سريعة">
                <Facts
                    items={[
                        { label: 'المواعيد', value: 'من 10 ص لـ 9 م' },
                        { label: 'الجمعة', value: 'من 2 م لـ 8 م' },
                        { label: 'العنوان', value: CLINIC.address },
                        { label: 'الموبايل والواتساب', value: CLINIC.phoneLabel },
                        { label: 'الدفع', value: 'كاش، فيزا، محافظ إلكترونية' },
                    ]}
                />
            </Group>

            <div className="dc-emergency">
                <span className="dc-emergency-tag">طوارئ</span>
                <p className="dc-emergency-text">ألم شديد، ورم في الوش، أو سن مكسور؟ متستناش الميعاد.</p>
                <ButtonLink href={`tel:${CLINIC.phone}`} variant="primary">اتصل دلوقتي</ButtonLink>
                <span className="dc-emergency-note">بنرد على الطوارئ لحد 12 بالليل.</span>
            </div>

            <Group label="الخدمات" heading="خدماتنا والأسعار">
                <Rows>
                    {SERVICES.map((item) => (
                        <Row key={item.key} name={item.name} detail={item.detail} value={item.price} valueKnown />
                    ))}
                </Rows>
                <Callout title="الأسعار المكتوبة بداية السعر" tone="note">
                    السعر النهائي بيتحدد بعد الفحص والأشعة، وبنكتبه في خطة العلاج قبل أي شغل.
                </Callout>
            </Group>

            <Group label="قبل وبعد" heading="الخدمة بتغيّر إيه">
                <div className="dc-ba-grid">
                    {BEFORE_AFTER.map((item) => (
                        <div key={item.title} className="dc-ba-card">
                            <h3 className="dc-ba-title">{item.title}</h3>
                            <p className="dc-ba-line"><span className="dc-ba-label">قبل</span>{item.before}</p>
                            <p className="dc-ba-line dc-ba-after"><span className="dc-ba-label">بعد</span>{item.after}</p>
                        </div>
                    ))}
                </div>
                <SectionNote>
                    النتيجة بتختلف من حالة لحالة. مفيش صور حالات على الموقع، وبنوريك صور الحالات الحقيقية في العيادة وبإذن أصحابها.
                </SectionNote>
            </Group>

            <Group label="الحجز" heading="احجز موعدك">
                <Booking />
            </Group>

            <Group label="الطبيبة" heading="د. مريم عبد الرحمن">
                <div className="dc-doctor">
                    <img className="dc-portrait" src={doctorPhoto} alt="د. مريم عبد الرحمن في العيادة بالبالطو الأبيض" />
                    <div className="dc-doctor-body">
                        <Facts
                            items={[
                                { label: 'التخصص', value: 'تركيبات وتجميل الأسنان' },
                                { label: 'الخبرة', value: '12 سنة' },
                                { label: 'الدراسة', value: 'بكالوريوس طب وجراحة الفم والأسنان' },
                                { label: 'التخصص الدقيق', value: 'دبلومة تركيبات الأسنان' },
                                { label: 'اللغات', value: 'العربي والإنجليزي' },
                            ]}
                        />
                        <Text>
                            <Paragraph>
                                بتراجع معاك نتيجة الفحص والخطة والسعر قبل أي خطوة، وبتفضل معاك في المتابعة بعد الجلسة. لو محتاج تسأل قبل ما تحجز، ابعت على واتساب العيادة وهي بترد بنفسها.
                            </Paragraph>
                        </Text>
                    </div>
                </div>
            </Group>

            <Group label="آراء المرضى" heading="بيقولوا إيه">
                <div className="dc-reviews">
                    {REVIEWS.map((review) => (
                        <figure key={review.name} className="dc-review">
                            <div className="dc-stars" aria-hidden="true">★★★★★</div>
                            <blockquote className="dc-quote">{review.quote}</blockquote>
                            <figcaption className="dc-review-meta">
                                <span className="dc-review-name">{review.name}</span>
                                <span>{review.service}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
                <SectionNote>الآراء دي توضيحية زي باقي محتوى الموقع التجريبي.</SectionNote>
            </Group>

            <Group label="التأمين والدفع" heading="التأمين وطرق الدفع">
                <Text>
                    <Paragraph>
                        بنشتغل مع شركات تأمين طبي كتير. ابعتلنا اسم الشركة ورقم الكارت قبل الموعد، والاستقبال بيأكدلك التغطية ونسبة التحمل قبل الجلسة.
                    </Paragraph>
                    <Bullets
                        items={[
                            'كاش في العيادة، والفاتورة بتتطبع بعد الجلسة.',
                            'فيزا وماستركارد على الماكينة.',
                            'فودافون كاش وإنستاباي على رقم العيادة.',
                            'تقسيط على 3 أو 6 شهور لبعض العلاجات، بعد موافقة شركة التقسيط.',
                        ]}
                    />
                </Text>
                <Callout title="قبل ما تيجي" tone="note">
                    العلاج اللي التأمين بيغطيه بيتأكد قبل الموعد، عشان متدفعش حاجة على الفاضي.
                </Callout>
            </Group>

            <Group label="أسئلة متكررة" heading="أسئلة بتتكرر">
                <div className="dc-faq">
                    {FAQ.map((item) => (
                        <details key={item.q} className="dc-faq-item">
                            <summary>{item.q}</summary>
                            <p>{item.a}</p>
                        </details>
                    ))}
                </div>
            </Group>

            <Group label="الزيارة" heading="العنوان والمواعيد">
                <Text>
                    <Paragraph>
                        العيادة في {CLINIC.address}، الدور الأول، وفيه أسانسير. {CLINIC.landmark}
                    </Paragraph>
                </Text>
                <div className="dc-actions">
                    <ButtonLink href={CLINIC.mapUrl} variant="secondary">افتح الموقع على خرائط جوجل</ButtonLink>
                    <ButtonLink href={`tel:${CLINIC.phone}`} variant="secondary">اتصل بالعيادة</ButtonLink>
                </div>
                <Rows>
                    <Row name="من السبت للخميس" detail={today >= 6 || today <= 4 ? 'النهارده' : undefined} value="من 10:00 ص لـ 9:00 م" />
                    <Row name="الجمعة" detail={today === 5 ? 'النهارده' : undefined} value="من 2:00 م لـ 8:00 م" />
                    <Row name="الطوارئ" detail="بالاتصال" value="لحد 12 بالليل" />
                </Rows>
                <SectionNote>
                    آخر ميعاد بيبدأ قبل القفل بساعة. لو جاي متأخر، اتصل بينا ونستناك.
                </SectionNote>
            </Group>

            <Closing>
                موقع تجريبي لعرض شكل الموقع: الأسماء والأسعار والآراء والأرقام كلها توضيحية. الحجز بيتأكد على واتساب العيادة. آخر تحديث: 18 ديسمبر 2026.
            </Closing>
        </FileCard>
    );
}

const navClass = ({ isActive }: { isActive: boolean }) => `site-link${isActive ? ' site-link--on' : ''}`;

export function App() {
    return (
        <div className="site" dir="rtl" lang="ar">
            <nav className="site-nav">
                <a className="site-brand" href="#/">
                    سمايل كير
                </a>
                <div className="site-links">
                    <NavLink className={navClass} to="/" end>
                        الموقع
                    </NavLink>
                    <NavLink className={navClass} to="/account">
                        حسابي
                    </NavLink>
                    <NavLink className={navClass} to="/admin">
                        لوحة العيادة
                    </NavLink>
                </div>
            </nav>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
            </Routes>
        </div>
    );
}
