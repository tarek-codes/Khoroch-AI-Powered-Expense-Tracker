'use client';

import React, { useEffect, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'motion/react';
import {
  ArrowRight, Microphone, ForkKnife, Car, ShoppingBag, WifiHigh, Television, HandCoins,
  Target, ChartPieSlice, Bell, Receipt, Check, X, Plus, Minus, ArrowsClockwise, Translate, Wallet, Sparkle, Sun, Moon, ArrowDown,
} from '@phosphor-icons/react';
import { Button } from '@astryxdesign/core/Button';
import { Text } from '@astryxdesign/core/Text';
import { Stack, HStack, VStack } from '@astryxdesign/core/Stack';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { useAppStore } from '@/store/appStore';
import { translations, formatMoney } from '@/lib/i18n';

type DemoKey = 'bn' | 'mixed' | 'en';
type IconType = React.ComponentType<{ size?: number; weight?: 'duotone' | 'regular' | 'bold'; style?: React.CSSProperties }>;

const voiceDemos: Record<DemoKey, { text: string; parsed: { name: string; meta: string; amount: number; Icon: IconType }[] }> = {
  bn: {
    text: 'রিকশা ভাড়া ৫০ টাকা এবং কাঁচাবাজারে ৮৫০ টাকা বিকাশে দিলাম',
    parsed: [
      { name: 'কাঁচাবাজার', meta: 'Groceries · bKash', amount: 850, Icon: ShoppingBag },
      { name: 'রিকশা ভাড়া', meta: 'Transport · Cash', amount: 50, Icon: Car },
    ],
  },
  mixed: {
    text: 'Uber ride 250 taka and dinner 680 taka নগদে পরিশোধ করেছি',
    parsed: [
      { name: 'Dinner', meta: 'Food & Dining · Nagad', amount: 680, Icon: ForkKnife },
      { name: 'Uber ride', meta: 'Transport · Card', amount: 250, Icon: Car },
    ],
  },
  en: {
    text: 'Paid Dot Internet 1200 taka and ChatGPT subscription 2400 taka',
    parsed: [
      { name: 'ChatGPT Plus', meta: 'Subscriptions · Card', amount: 2400, Icon: Television },
      { name: 'Dot Internet', meta: 'Utility bills · bKash', amount: 1200, Icon: WifiHigh },
    ],
  },
};

const accent = { color: 'var(--color-text-accent)' } as const;
const SECTIONS = ['features', 'how-it-works', 'insights', 'why', 'faq'] as const;

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Voice UI demo: a live mic with ripples, a waveform that moves while words are "heard", then the parsed expense. */
function TalkingDemo({ L }: { L: (en: string, b: string) => string }) {
  const phrases: { say: string; cat: string; amt: string; Icon: IconType }[] = [
    { say: L('Tea, 20 taka', 'চা ২০ টাকা'), cat: L('Food', 'খাবার'), amt: '20', Icon: ForkKnife },
    { say: L('Rickshaw fare, 60 taka', 'রিকশা ভাড়া ৬০ টাকা'), cat: L('Transport', 'যাতায়াত'), amt: '60', Icon: Car },
    { say: L('Lunch, 180 taka by bKash', 'দুপুরের খাবার ১৮০ টাকা বিকাশে'), cat: L('Food', 'খাবার'), amt: '180', Icon: ForkKnife },
  ];
  const [i, setI] = useState(0);
  const [heard, setHeard] = useState(0);
  const words = phrases[i].say.split(' ');
  const done = heard >= words.length;
  useEffect(() => {
    const id = setTimeout(() => (done ? (setI((n) => (n + 1) % phrases.length), setHeard(0)) : setHeard((h) => h + 1)), done ? 2200 : 420);
    return () => clearTimeout(id);
  }, [heard, done, phrases.length]);
  const { cat, amt, Icon } = phrases[i];
  return (
    <div className="lp-tile-b relative overflow-hidden flex flex-col items-center justify-center gap-6 text-center" style={{ aspectRatio: '1 / 1.04', borderRadius: 28, padding: 24 }}>
      <div className="relative flex items-center justify-center" style={{ width: 120, height: 120 }}>
        {[0, 1].map((k) => (
          <motion.span key={k} className="absolute inset-0 rounded-full" style={{ background: 'var(--color-accent)' }} initial={{ opacity: 0.28, scale: 0.7 }} animate={{ opacity: 0, scale: 1.5 }} transition={{ duration: 2.2, repeat: Infinity, delay: k * 1.1, ease: 'easeOut' }} />
        ))}
        <span className="relative inline-flex items-center justify-center rounded-full" style={{ width: 76, height: 76, background: 'var(--color-accent)', color: 'var(--color-on-accent)' }}><Microphone size={34} weight="fill" /></span>
      </div>

      <div className="flex items-center justify-center gap-[3px]" style={{ height: 44 }} aria-hidden>
        {Array.from({ length: 29 }).map((_, k) => {
          const mid = 1 - Math.abs(k - 14) / 14; // taller in the middle
          return (
            <motion.span key={k} style={{ width: 4, height: 44, borderRadius: 2, background: 'var(--color-accent)', opacity: done ? 0.35 : 0.9, originY: 0.5 }}
              animate={{ scaleY: done ? 0.1 : [0.15, 0.25 + mid * 0.75, 0.2, 0.2 + mid * 0.6, 0.15] }}
              transition={{ duration: 0.9 + (k % 5) * 0.14, repeat: Infinity, delay: k * 0.04, ease: 'easeInOut' }} />
          );
        })}
      </div>

      <div style={{ minHeight: 64 }}>
        <Text size="xl" weight="medium">“{words.slice(0, heard).join(' ')}{done ? '' : '…'}”</Text>
      </div>

      <div style={{ minHeight: 44 }}>
        {done && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="lp-note" style={{ position: 'static', display: 'inline-block' }}>
            <HStack gap={2} align="center"><Icon size={18} weight="duotone" style={accent} /><Text weight="medium">{cat}</Text><Text weight="semibold" hasTabularNumbers>৳{amt}</Text><Check size={14} weight="bold" style={accent} /></HStack>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/** One full-viewport section: a rounded container (tones b, deep) or plain page (tone a). */
function Panel({ tone, id, children, pad = 'clamp(40px, 6vw, 80px)' }: { tone: 'a' | 'b' | 'c' | 'deep'; id?: string; children: React.ReactNode; pad?: string }) {
  return (
    <section id={id} className="lp-sec">
      <div className={tone === 'a' ? 'lp-card-plain' : `lp-panel lp-panel-${tone} lp-inset`} style={{ paddingBlock: pad }}>
        <Stack paddingInline={6} maxWidth={1120} className="mx-auto w-full">{children}</Stack>
      </div>
    </section>
  );
}

function SectionTitle({ title, body }: { title: React.ReactNode; body?: string }) {
  return (
    <VStack gap={3} align="center" className="text-center mx-auto" maxWidth={620}>
      <h2 className="lp-h2" style={{ textWrap: 'balance' }}>{title}</h2>
      {body && <Text type="large" color="secondary" justify="center">{body}</Text>}
    </VStack>
  );
}

/** Loops: receipt on the left is scanned, then the filed expense appears on the right. */
function ReceiptDemo({ locale, L }: { locale: 'en' | 'bn'; L: (en: string, b: string) => string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px' });
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  useEffect(() => {
    if (!inView) return;
    const ms = [900, 2400, 4200] as const;
    const id = setTimeout(() => setPhase(((phase + 1) % 3) as 0 | 1 | 2), ms[phase]);
    return () => clearTimeout(id);
  }, [inView, phase]);
  const rows: [string, number][] = [['Napa Extra x2', 24], ['Saline 500ml', 85], ['Vitamin C', 210]];
  return (
    <div ref={ref} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-6 lp-tile-b" style={{ padding: 'clamp(20px, 3vw, 36px)' }}>
      {/* paper receipt */}
      <div className="relative mx-auto w-full" style={{ maxWidth: 250, transform: 'rotate(-2deg)' }}>
        <div className="lp-receipt relative overflow-hidden" style={{ padding: '18px 18px 22px' }}>
          <div className="text-center" style={{ fontWeight: 700, letterSpacing: 1 }}>LAZZ PHARMA</div>
          <div className="text-center" style={{ opacity: 0.6, fontSize: 11, marginBottom: 12 }}>Dhanmondi, Dhaka</div>
          {rows.map(([n, a]) => (
            <div key={n} className="flex justify-between" style={{ padding: '3px 0' }}><span>{n}</span><span>{a}.00</span></div>
          ))}
          <div className="flex justify-between" style={{ padding: '3px 0', opacity: 0.6 }}><span>VAT</span><span>0.00</span></div>
          <div className="flex justify-between" style={{ marginTop: 8, paddingTop: 8, fontWeight: 700, borderTop: '1px dashed rgba(0,0,0,.35)' }}><span>TOTAL</span><span>319.00</span></div>
          {phase === 1 && <motion.div className="lp-scan" initial={{ top: 0 }} animate={{ top: '100%' }} transition={{ duration: 2.2, ease: 'linear' }} />}
        </div>
      </div>

      <div className="flex justify-center" style={{ color: 'var(--color-text-accent)' }}>
        <ArrowRight size={28} weight="bold" className="rotate-90 sm:rotate-0" />
      </div>

      {/* filed expense */}
      <div className="lp-tile-a" style={{ padding: 22, minHeight: 200 }}>
        <AnimatePresence mode="wait">
          {phase === 2 ? (
            <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <VStack gap={3} align="stretch">
                <HStack gap={2} align="center"><Check size={16} weight="bold" style={accent} /><Text type="supporting" color="accent" weight="medium">{L('Expense added', 'খরচ যোগ হয়েছে')}</Text></HStack>
                <HStack justify="between" align="center">
                  <VStack gap={0} align="start"><Text weight="medium">Lazz Pharma</Text><Text type="supporting" color="secondary">{L('Health and medical · 3 items', 'স্বাস্থ্য · ৩টি আইটেম')}</Text></VStack>
                  <Text size="xl" weight="medium" hasTabularNumbers>{formatMoney(319, locale)}</Text>
                </HStack>
                {rows.map(([n, amt]) => (
                  <HStack key={n} justify="between"><Text type="supporting" color="secondary">{n}</Text><Text type="supporting" hasTabularNumbers>{formatMoney(amt, locale)}</Text></HStack>
                ))}
              </VStack>
            </motion.div>
          ) : (
            <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <VStack gap={3} align="stretch">
                <Text type="supporting" color="secondary">{phase === 1 ? L('Reading the receipt…', 'রসিদ পড়া হচ্ছে…') : L('Waiting for a receipt', 'রসিদের অপেক্ষায়')}</Text>
                {[0.9, 0.65, 0.8].map((w, i) => (
                  <div key={i} style={{ height: 12, width: `${w * 100}%`, borderRadius: 6, background: 'var(--color-background-surface)', opacity: phase === 1 ? 1 : 0.6 }} />
                ))}
              </VStack>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { user, isHydrated, locale, setLocale, theme, setTheme } = useAppStore();
  const t = translations[locale];
  const bn = locale === 'bn';
  const L = (en: string, b: string) => (bn ? b : en);
  const [demo, setDemo] = useState<DemoKey>('bn');
  const [active, setActive] = useState<string>('');
  const [openFaq, setOpenFaq] = useState(0);
  const [navHidden, setNavHidden] = useState(false);
  const signedIn = isHydrated && !!user;
  const cta = signedIn ? '/dashboard' : '/register';

  // Scroll-spy for the floating nav.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const onTop = () => { setNavHidden(window.scrollY > window.innerHeight * 0.5); if (window.scrollY < 200) setActive(''); };
    onTop();
    window.addEventListener('scroll', onTop, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onTop); };
  }, []);

  const navLinks: [string, string][] = [
    ['features', L('Features', 'ফিচার')],
    ['how-it-works', L('How it works', 'কীভাবে কাজ করে')],
    ['insights', L('Insights', 'ইনসাইট')],
    ['why', L('Why Khoroch', 'কেন খরচ')],
    ['faq', L('FAQ', 'প্রশ্নোত্তর')],
  ];

  const features: { Icon: IconType; title: string; body: string }[] = [
    { Icon: Microphone, title: L('Voice entry', 'ভয়েস এন্ট্রি'), body: L('Say it in Bangla, English or both. Several items in one sentence become separate expenses.', 'বাংলা, ইংরেজি বা মিশিয়ে বলুন। এক বাক্যে একাধিক খরচ আলাদা এন্ট্রি হয়।') },
    { Icon: Receipt, title: L('Receipt scan', 'রসিদ স্ক্যান'), body: L('Photograph a bill. The total, VAT and line items are read for you.', 'মেমোর ছবি তুললেই মোট, ভ্যাট ও আইটেম পড়ে নেয়।') },
    { Icon: Target, title: L('Monthly budget', 'মাসিক বাজেট'), body: L('Set a target and watch what is left update as you spend.', 'টার্গেট ঠিক করুন, খরচের সাথে সাথে বাকিটা দেখুন।') },
    { Icon: Bell, title: L('Bills and due dates', 'বিল ও তারিখ'), body: L('Electricity, internet, rent. Reminded before they are due.', 'বিদ্যুৎ, ইন্টারনেট, ভাড়া — সময়ের আগেই মনে করিয়ে দেয়।') },
    { Icon: ArrowsClockwise, title: L('Subscriptions', 'সাবস্ক্রিপশন'), body: L('See every recurring charge in one list before it renews.', 'নবায়নের আগেই সব রিকারিং চার্জ এক তালিকায়।') },
    { Icon: HandCoins, title: L('Lend and borrow', 'ধার-দেনা'), body: L('Keep what friends owe you, and what you owe, straight.', 'কে কত দেবে আর আপনি কত দেবেন, হিসাব থাকুক পরিষ্কার।') },
    { Icon: ChartPieSlice, title: L('Spending analytics', 'খরচের বিশ্লেষণ'), body: L('Categories, trends and months compared at a glance.', 'ক্যাটাগরি, ট্রেন্ড ও মাসের তুলনা এক নজরে।') },
    { Icon: Wallet, title: L('bKash, Nagad and cash', 'বিকাশ, নগদ ও ক্যাশ'), body: L('Every payment channel is tracked, so balances add up.', 'সব পেমেন্ট চ্যানেল ট্র্যাক হয়, হিসাব মেলে।') },
    { Icon: Translate, title: L('Bangla and English', 'বাংলা ও ইংরেজি'), body: L('The whole app switches language, numerals included.', 'সম্পূর্ণ অ্যাপ বদলে যায়, সংখ্যাসহ।') },
  ];

  const steps: { n: string; title: string; body: string; visual: React.ReactNode }[] = [
    {
      n: L('Step 1', 'ধাপ ১'), title: L('Set your budget', 'বাজেট সেট করুন'),
      body: L('Pick a monthly number that feels honest.', 'মাসের জন্য একটি বাস্তব অঙ্ক ঠিক করুন।'),
      visual: (
        <VStack gap={2} align="stretch" className="w-full px-6">
          <Text type="supporting" color="secondary">{L('Monthly budget', 'মাসিক বাজেট')}</Text>
          <Text size="2xl" weight="medium" hasTabularNumbers>{formatMoney(25000, locale)}</Text>
          <ProgressBar label="budget" isLabelHidden value={0} variant="accent" />
        </VStack>
      ),
    },
    {
      n: L('Step 2', 'ধাপ ২'), title: L('Say it or snap it', 'বলুন বা ছবি তুলুন'),
      body: L('Voice, a receipt photo or a quick form.', 'ভয়েস, রসিদের ছবি বা কুইক ফর্ম।'),
      visual: (
        <HStack gap={3} align="center" className="px-6">
          <span className="inline-flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 999, background: 'var(--color-accent)', color: 'var(--color-on-accent)' }}><Microphone size={22} weight="fill" /></span>
          <Text weight="medium">{L('“Tea 20, rickshaw 60”', '“চা ২০, রিকশা ৬০”')}</Text>
        </HStack>
      ),
    },
    {
      n: L('Step 3', 'ধাপ ৩'), title: L('See where it went', 'দেখুন কোথায় গেল'),
      body: L('Categories and channels, sorted for you.', 'ক্যাটাগরি ও চ্যানেল অনুযায়ী সাজানো।'),
      visual: (
        <VStack gap={3} align="stretch" className="w-full px-6">
          {([[L('Food', 'খাবার'), 62, ForkKnife], [L('Transport', 'যাতায়াত'), 28, Car]] as [string, number, IconType][]).map(([n, v, Icon]) => (
            <HStack key={n} gap={3} align="center"><Icon size={20} weight="duotone" style={accent} /><div className="flex-1"><ProgressBar label={n} isLabelHidden value={v} variant="accent" /></div><Text type="supporting" color="secondary" hasTabularNumbers>{v}%</Text></HStack>
          ))}
        </VStack>
      ),
    },
  ];

  const compare: [string, string, string][] = [
    [L('Notes app and memory', 'নোট অ্যাপ আর স্মৃতি'), L('Every expense logged in seconds', 'সেকেন্ডে প্রতিটি খরচ রেকর্ড'), L('Say it, and it is written down.', 'বললেই লেখা হয়ে যায়।')],
    [L('Receipts lost in a drawer', 'ড্রয়ারে হারানো মেমো'), L('Receipts read by AI', 'এআই পড়ে মেমো'), L('Total, VAT and items captured.', 'মোট, ভ্যাট ও আইটেম সংরক্ষিত।')],
    [L('Bills paid late', 'দেরিতে বিল'), L('Reminded before the due date', 'তারিখের আগেই রিমাইন্ডার'), L('Bills and subscriptions in one list.', 'বিল ও সাবস্ক্রিপশন এক তালিকায়।')],
    [L('Who owes whom, forgotten', 'কে কাকে দেবে, ভুলে যাওয়া'), L('Loans tracked honestly', 'ধার-দেনার সঠিক হিসাব'), L('Lent and borrowed, always visible.', 'ধার দেওয়া-নেওয়া সবসময় চোখের সামনে।')],
    [L('English-only finance apps', 'শুধু ইংরেজির অ্যাপ'), L('Built for Bangla', 'বাংলার জন্য তৈরি'), L('Bangla voice, numerals and bKash.', 'বাংলা ভয়েস, সংখ্যা ও বিকাশ।')],
  ];

  const faqs = [
    { q: L('Is Khoroch free?', 'খরচ কি ফ্রি?'), a: L('Yes. Khoroch is free and open source, with no platform fee.', 'হ্যাঁ। খরচ সম্পূর্ণ ফ্রি এবং ওপেন সোর্স — কোনো প্ল্যাটফর্ম ফি নেই।') },
    { q: L('Which languages does voice input understand?', 'ভয়েস ইনপুট কোন কোন ভাষা বোঝে?'), a: L('Bangla, English, and mixed “Benglish”. Several items in one sentence become separate expenses.', 'বাংলা, ইংরেজি এবং মিশ্র “বাংলিশ”। এক বাক্যে একাধিক খরচ বললে আলাদা এন্ট্রি তৈরি হয়।') },
    { q: L('Can it read paper receipts?', 'কাগজের রসিদ কি পড়তে পারে?'), a: L('Upload a photo of a supermarket, restaurant or pharmacy receipt. Vision AI reads the total, VAT and line items.', 'সুপারশপ, রেস্তোরাঁ বা ফার্মেসির মেমোর ছবি আপলোড করলে এআই মোট, ভ্যাট ও আইটেম আলাদা করে।') },
    { q: L('Does it work with bKash and Nagad?', 'বিকাশ ও নগদ কি সাপোর্ট করে?'), a: L('Yes. bKash, Nagad, cards, bank transfer and cash are all tracked as payment methods.', 'হ্যাঁ। বিকাশ, নগদ, কার্ড, ব্যাংক ট্রান্সফার ও ক্যাশ — সবই পেমেন্ট মেথড হিসেবে ট্র্যাক হয়।') },
    { q: L('Can I run it myself?', 'আমি কি নিজে চালাতে পারব?'), a: L('The full source is on GitHub: a Next.js frontend and a NestJS and PostgreSQL backend.', 'পুরো সোর্স GitHub-এ আছে: Next.js ফ্রন্টএন্ড এবং NestJS + PostgreSQL ব্যাকএন্ড।') },
  ];

  return (
    <div className="lp-root" style={{ color: 'var(--color-text-primary)', background: 'var(--color-background-body)' }}>
      {/* ───────── Floating nav ───────── */}
      {/* Top-right controls, outside the navbar: login / get started, then language and theme */}
      <div className={`fixed z-50 flex items-center gap-2 ${navHidden ? "lp-ctl-hide" : ""}`} style={{ top: 24, right: 'clamp(12px, 2vw, 28px)', transition: 'transform .35s ease, opacity .25s ease' }} aria-hidden={navHidden}>
        {/* Login and get started live outside the navbar */}
      {!signedIn && <Button label={t.login} variant="secondary" href="/login" />}
      <Button label={signedIn ? L('Dashboard', 'ড্যাশবোর্ড') : L('Get started', 'শুরু করুন')} variant="primary" href={cta} />
        <div className="flex items-center gap-1 lp-float-nav" style={{ padding: 4 }}>
        <button className="lp-navlink" onClick={() => setLocale(bn ? 'en' : 'bn')}>{bn ? 'English' : 'বাংলা'}</button>
        <button className="lp-navlink inline-flex items-center" aria-label={L('Toggle theme', 'থিম বদলান')} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
      </div>
      </div>

      {/* Navbar: visible on the hero, hides once you scroll down */}
      <div className="fixed inset-x-0 z-40 hidden lg:flex justify-center px-3 pointer-events-none" style={{ top: 24, transform: navHidden ? 'translateY(-140%)' : 'none', opacity: navHidden ? 0 : 1, transition: 'transform .35s ease, opacity .25s ease' }}>
        <header className="lp-float-nav flex items-center gap-4 pointer-events-auto" style={{ padding: '8px 10px' }} aria-hidden={navHidden}>
          <nav className="flex items-center gap-1">
            <a href="#" className="lp-navlink" data-active={active === ''} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{L('Home', 'হোম')}</a>
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="lp-navlink" data-active={active === id}>{label}</a>
            ))}
          </nav>
        </header>
      </div>

      <main>
        {/* ───────── Hero ───────── */}
        <section className="lp-band-a flex flex-col relative" style={{ minHeight: '100svh', paddingTop: 88, scrollSnapAlign: 'start' }}>
          <div className="flex-1 flex items-center"><Stack paddingInline={6} maxWidth={1120} className="mx-auto w-full">
            <div className="flex flex-col items-center text-center mx-auto" style={{ maxWidth: 640 }}>
              <motion.img
                src="/logo-smooth-rounded.svg" alt="খরচ — Khoroch"
                initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                style={{ width: 'clamp(200px, 26vw, 320px)', height: 'auto' }}
              />
              <motion.h1
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
                style={{ marginTop: 28, fontSize: 'clamp(1.75rem, 3.4vw, 2.6rem)', lineHeight: 1.15, fontWeight: 600, letterSpacing: '-0.025em', textWrap: 'balance', textTransform: 'capitalize' }}
              >
                {bn ? (<>প্রতিটি টাকার হিসাব, <span style={accent}>কথা বললেই</span></>) : (<>Know where every taka goes, <span style={accent}>just by saying it</span></>)}
              </motion.h1>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }} style={{ marginTop: 36 }}>
                <HStack gap={6} align="center" wrap="wrap" justify="center">
                  <Button label={L('Start for free', 'বিনামূল্যে শুরু করুন')} variant="primary" size="lg" href={cta} />
                  <a href="#features" className="lp-arrow-link">{L('See what it does', 'কী কী করে দেখুন')}<ArrowRight size={16} weight="bold" /></a>
                </HStack>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.4 }} style={{ marginTop: 28 }}>
                <HStack gap={6} wrap="wrap" align="center" justify="center">
                  {[L('Free and open source', 'ফ্রি ও ওপেন সোর্স'), L('No credit card', 'কার্ড লাগবে না'), L('bKash and Nagad ready', 'বিকাশ ও নগদ')].map((x) => (
                    <HStack key={x} gap={1.5} align="center"><Check size={14} weight="bold" style={accent} /><Text type="supporting" color="secondary">{x}</Text></HStack>
                  ))}
                </HStack>
              </motion.div>
            </div>
          </Stack></div>
          <a href="#features" aria-label={L('Scroll down', 'নিচে স্ক্রল করুন')} className="lp-scroll-cta flex flex-col items-center gap-1 mx-auto" style={{ paddingBottom: 28 }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{L('Scroll down', 'নিচে স্ক্রল করুন')}</span>
            <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} className="inline-flex"><ArrowDown size={20} weight="bold" /></motion.span>
          </a>
        </section>

        {/* ───────── Features grid ───────── */}
        <Panel tone="a" id="features">
          <VStack gap={10} align="stretch">
            <Reveal><SectionTitle title={L('Everything between two salary days', 'দুই বেতনের মাঝের সবকিছু')} body={L('Nine small tools, one calm place for your money.', 'নয়টি ছোট টুল, আপনার টাকার জন্য একটি শান্ত জায়গা।')} /></Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map(({ Icon, title, body }, i) => (
                <Reveal key={title} delay={(i % 3) * 0.06}>
                  <div className="lp-tile-s lp-tile-hover h-full" style={{ padding: 28 }}>
                    <VStack gap={3} align="start">
                      <Icon size={30} weight="duotone" style={accent} />
                      <Text size="lg" weight="medium">{title}</Text>
                      <Text color="secondary">{body}</Text>
                    </VStack>
                  </div>
                </Reveal>
              ))}
            </div>
          </VStack>
        </Panel>

        {/* ───────── Voice ───────── */}
        <Panel tone="b">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-14 gap-y-10 items-center">
            <div className="lg:col-span-5">
              <Reveal><TalkingDemo L={L} /></Reveal>
            </div>
            <div className="lg:col-span-7">
              <Reveal delay={0.08}>
                <VStack gap={6} align="stretch">
                  <HStack gap={3} align="center"><Microphone size={26} weight="duotone" style={accent} /><h2 className="lp-h2">{L('Just say what you spent', 'শুধু বলুন আপনি কী খরচ করেছেন')}</h2></HStack>
                  <Text type="large" color="secondary">{L('Speak the way you actually talk, in Bangla, English or a mix of both. The AI splits merchants, categories and amounts for you.', 'বাংলা, ইংরেজি বা চলতি বাংলিশে কথা বলুন। এআই স্বয়ংক্রিয়ভাবে ক্যাটাগরি, মার্চেন্ট ও টাকার পরিমাণ আলাদা করে সনাক্ত করবে।')}</Text>
                  <HStack gap={6}>
                    {([['bn', 'বাংলা'], ['mixed', 'Benglish'], ['en', 'English']] as const).map(([k, label]) => (
                      <button key={k} onClick={() => setDemo(k)} style={{ paddingBottom: 6, fontWeight: 500, fontSize: 14, color: demo === k ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', borderBottom: `2px solid ${demo === k ? 'var(--color-accent)' : 'transparent'}` }}>{label}</button>
                    ))}
                  </HStack>
                  <Text size="xl" weight="medium">“{voiceDemos[demo].text}”</Text>
                  <VStack gap={4} align="stretch">
                    {voiceDemos[demo].parsed.map(({ name, meta, amount, Icon }) => (
                      <HStack key={name} justify="between" align="center" gap={4}>
                        <HStack gap={3} align="center">
                          <Icon size={24} weight="duotone" style={accent} />
                          <VStack gap={0} align="start"><Text weight="medium">{name}</Text><Text type="supporting" color="secondary">{meta}</Text></VStack>
                        </HStack>
                        <Text size="lg" weight="medium" hasTabularNumbers>{formatMoney(amount, locale)}</Text>
                      </HStack>
                    ))}
                  </VStack>
                </VStack>
              </Reveal>
            </div>
          </div>
        </Panel>

        {/* ───────── Receipts: show the conversion ───────── */}
        <Panel tone="a">
          <VStack gap={10} align="stretch">
            <Reveal>
              <VStack gap={3} align="center" className="text-center mx-auto" maxWidth={620}>
                <HStack gap={3} align="center" justify="center"><Receipt size={26} weight="duotone" style={accent} /><h2 className="lp-h2">{L('Snap the receipt', 'রসিদের ছবি তুলুন')}</h2></HStack>
                <Text type="large" color="secondary" justify="center">{L('A supermarket slip, a pharmacy chit or a restaurant bill. Khoroch reads every line and files it as an expense.', 'মেমোর ছবি তুললেই প্রতিটি লাইন পড়ে খরচ হিসেবে জমা হয়ে যায়।')}</Text>
              </VStack>
            </Reveal>
            <Reveal delay={0.08}><div className="mx-auto w-full" style={{ maxWidth: 860 }}><ReceiptDemo locale={locale} L={L} /></div></Reveal>
          </VStack>
        </Panel>

        {/* ───────── How it works: three mini-UIs ───────── */}
        <Panel tone="b" id="how-it-works">
          <VStack gap={10} align="stretch">
            <Reveal><SectionTitle title={L('Up and running in a minute', 'এক মিনিটেই শুরু')} body={L('Three small steps, and your month is clear.', 'তিনটি ছোট ধাপ, আর আপনার মাস পরিষ্কার।')} /></Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.07}>
                  <VStack gap={4} align="stretch" className="h-full">
                    <div className="lp-tile-b flex items-center justify-center" style={{ height: 168 }}>{s.visual}</div>
                    <VStack gap={1} align="start" paddingInline={2}>
                      <Text type="supporting" color="accent" weight="medium">{s.n}</Text>
                      <Text size="lg" weight="medium">{s.title}</Text>
                      <Text color="secondary">{s.body}</Text>
                    </VStack>
                  </VStack>
                </Reveal>
              ))}
            </div>
          </VStack>
        </Panel>

        {/* ───────── Insights (an answer that shows its working) ───────── */}
        <Panel tone="a" id="insights">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 items-center">
            <Reveal>
              <VStack gap={6} align="start">
                <HStack gap={3} align="center"><Sparkle size={26} weight="duotone" style={accent} /><h2 className="lp-h2">{L('Insights in plain words', 'সহজ ভাষায় ইনসাইট')}</h2></HStack>
                <Text type="large" color="secondary">{L('Khoroch reads your own expenses and tells you what changed, then shows the records behind it.', 'খরচ আপনার নিজের খরচগুলো পড়ে কী বদলেছে বলে দেয়, আর পেছনের হিসাবও দেখায়।')}</Text>
                <VStack gap={4} align="stretch">
                  {([
                    [L('Shows its working', 'হিসাব দেখায়'), L('Every insight points to the expenses it came from.', 'প্রতিটি ইনসাইট কোন খরচ থেকে এসেছে তা দেখায়।')],
                    [L('Only your data', 'শুধু আপনার তথ্য'), L('It reads your expenses and nobody else’s.', 'শুধু আপনার খরচ পড়ে, আর কারও নয়।')],
                    [L('Says when it is unsure', 'অনিশ্চিত হলে বলে'), L('Too little data? It tells you instead of guessing.', 'তথ্য কম হলে আন্দাজ না করে জানিয়ে দেয়।')],
                  ] as [string, string][]).map(([h, b]) => (
                    <HStack key={h} gap={3} align="start"><Check size={18} weight="bold" style={{ ...accent, marginTop: 3 }} /><VStack gap={0.5} align="start"><Text weight="medium">{h}</Text><Text color="secondary">{b}</Text></VStack></HStack>
                  ))}
                </VStack>
              </VStack>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="lp-tile-s" style={{ padding: 28 }}>
                <VStack gap={5} align="stretch">
                  <HStack gap={2} align="center"><Sparkle size={18} weight="fill" style={accent} /><Text type="supporting" color="secondary">{L('Khoroch insight', 'খরচ ইনসাইট')}</Text></HStack>
                  <Text size="lg" weight="medium">{L('You spent 12% less on food this month than last month.', 'গত মাসের চেয়ে এ মাসে খাবারে ১২% কম খরচ হয়েছে।')}</Text>
                  <div className="lp-tile-a" style={{ padding: 20 }}>
                    <VStack gap={3} align="stretch">
                      <HStack justify="between"><Text type="supporting" color="secondary">{L('Based on 14 expenses', '১৪টি খরচের ভিত্তিতে')}</Text><Text type="supporting" color="accent" weight="medium">{L('Food and dining', 'খাবার')}</Text></HStack>
                      {([['Shwapno', 1950], [L('Dinner out', 'বাইরে ডিনার'), 1280], [L('Tea and snacks', 'চা ও নাস্তা'), 640]] as [string, number][]).map(([n, a]) => (
                        <HStack key={n} justify="between"><Text color="secondary">{n}</Text><Text hasTabularNumbers>{formatMoney(a, locale)}</Text></HStack>
                      ))}
                    </VStack>
                  </div>
                </VStack>
              </div>
            </Reveal>
          </div>
        </Panel>

        {/* ───────── Why Khoroch ───────── */}
        <Panel tone="b" id="why">
          <VStack gap={10} align="stretch">
            <Reveal><SectionTitle title={<span className="inline-flex items-center justify-center">{L('Why', 'কেন')}<img src="/logo-smooth-rounded.svg" alt="Khoroch" width={104} height={57} style={{ height: '2.3em', width: 'auto', margin: '-0.4em -0.7em -0.4em -0.5em' }} />?</span>} /></Reveal>
            <div className="grid grid-cols-2 gap-4 mx-auto w-full" style={{ maxWidth: 880 }}>
              <Text type="supporting" color="secondary" weight="medium" className="px-4">{L('Without Khoroch', 'খরচ ছাড়া')}</Text>
              <Text type="supporting" color="accent" weight="medium" className="px-4">{L('With Khoroch', 'খরচ সহ')}</Text>
              {compare.map(([a, b, c]) => (
                <React.Fragment key={a}>
                  <div className="flex items-center gap-3" style={{ padding: '18px 20px', borderRadius: 20, background: 'color-mix(in srgb, var(--color-background-body) 60%, transparent)' }}>
                    <X size={16} weight="bold" style={{ color: 'var(--color-text-secondary)', flexShrink: 0 }} /><Text color="secondary">{a}</Text>
                  </div>
                  <div className="lp-tile-b flex items-start gap-3" style={{ padding: '18px 20px', borderRadius: 20 }}>
                    <Check size={16} weight="bold" style={{ ...accent, flexShrink: 0, marginTop: 4 }} />
                    <VStack gap={0.5} align="start"><Text weight="medium">{b}</Text><Text type="supporting" color="secondary">{c}</Text></VStack>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </VStack>
        </Panel>

        {/* ───────── FAQ: the open answer takes the accent ───────── */}
        <Panel tone="a" id="faq">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-16 gap-y-8">
            <div className="lg:col-span-4">
              <VStack gap={2} align="start"><h2 className="lp-h2">{L('Questions', 'প্রশ্নোত্তর')}</h2><Text color="secondary">{L('What people ask before they sign up.', 'সাইন আপের আগে যা জানতে চান।')}</Text></VStack>
            </div>
            <div className="lg:col-span-8">
              <VStack gap={3} align="stretch">
                {faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className={open ? 'lp-faq-open' : 'lp-faq-closed'} style={{ borderRadius: 24, padding: '20px 24px' }}>
                      <button className="w-full flex items-center justify-between gap-4 text-left cursor-pointer" aria-expanded={open} onClick={() => setOpenFaq(open ? -1 : i)}>
                        <span style={{ fontSize: 17, fontWeight: 500 }}>{f.q}</span>
                        <span className="inline-flex items-center justify-center shrink-0" style={{ width: 32, height: 32, borderRadius: 999, background: open ? '#F1EEE3' : 'var(--color-background-body)', color: open ? '#143627' : 'var(--color-text-primary)' }}>
                          {open ? <Minus size={16} weight="bold" /> : <Plus size={16} weight="bold" />}
                        </span>
                      </button>
                      {open && <p style={{ marginTop: 12, lineHeight: 1.6, color: '#E4E0D2' }}>{f.a}</p>}
                    </div>
                  );
                })}
              </VStack>
            </div>
          </div>
        </Panel>
      </main>

      {/* ───────── Footer: closing call to action + links ───────── */}
      <Panel tone="deep" id="footer">
        <Stack gap={10} className="w-full">
          <div className="flex flex-col items-center text-center gap-6 mx-auto" style={{ maxWidth: 720 }}>
            <h2 className="lp-h2" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', textWrap: 'balance', color: '#F1EEE3' }}>
              {L('Start knowing where your money goes', 'খরচের হিসাব সাজাতে আপনি প্রস্তুত?')}
            </h2>
            <p className="lp-deep-muted" style={{ fontSize: 18 }}>{L('It takes a minute to set up, and it is free.', 'আজই শুরু করুন সম্পূর্ণ বিনামূল্যে। কোনো ক্রেডিট কার্ডের প্রয়োজন নেই।')}</p>
            <a href={cta} className="lp-footer-cta inline-flex items-center gap-2">{L('Create a free account', 'বিনামূল্যে অ্যাকাউন্ট খুলুন')}<ArrowRight size={18} weight="bold" /></a>
          </div>

          <HStack justify="between" align="center" wrap="wrap" gap={6}>
            <HStack gap={4} align="center">
              <span className="inline-flex" style={{ background: '#F1EEE3', borderRadius: 16, padding: '8px 14px' }}><img src="/logo-smooth-rounded.svg" alt="খরচ" style={{ height: 40, width: 'auto' }} /></span>
              <span className="lp-deep-muted" style={{ fontSize: 14 }}>© {new Date().getFullYear()} Khoroch</span>
            </HStack>
            <HStack gap={6} wrap="wrap">
              {[['#features', L('Features', 'ফিচার')], ['#faq', L('FAQ', 'প্রশ্নোত্তর')], ['/login', t.login], ['/register', t.register], ['https://github.com/tarek-codes/Khoroch-AI-Powered-Expense-Tracker', 'GitHub']].map(([h, l]) => (
                <a key={h} href={h} className="lp-deep-muted lp-footer-link" style={{ fontSize: 15 }}>{l}</a>
              ))}
            </HStack>
          </HStack>
        </Stack>
      </Panel>
    </div>
  );
}
