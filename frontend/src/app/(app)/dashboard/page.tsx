'use client';

import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Microphone, UploadSimple, Plus, Sun, Moon, Translate } from '@phosphor-icons/react';
import { SERIES } from '@/lib/chartColors';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Text } from '@astryxdesign/core/Text';
import { Stack, HStack, VStack } from '@astryxdesign/core/Stack';
import { Grid } from '@astryxdesign/core/Grid';
import { Link } from '@astryxdesign/core/Link';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Table } from '@astryxdesign/core/Table';
import { api } from '@/lib/api';
import { useAppStore } from '@/store/appStore';
import { translations, formatMoney, toBengaliNumber, formatFirstName } from '@/lib/i18n';
// Recharts is heavy, so it loads after the page is interactive instead of blocking it.
const CategoryDonut = dynamic(() => import('@/components/DashboardCharts').then((m) => m.CategoryDonut), { ssr: false });
const TrendBars = dynamic(() => import('@/components/DashboardCharts').then((m) => m.TrendBars), { ssr: false });
const VoiceModal = dynamic(() => import('@/components/VoiceModal').then((m) => m.VoiceModal), { ssr: false });
const ReceiptModal = dynamic(() => import('@/components/ReceiptModal').then((m) => m.ReceiptModal), { ssr: false });
const AddExpenseModal = dynamic(() => import('@/components/AddExpenseModal').then((m) => m.AddExpenseModal), { ssr: false });
const BudgetModal = dynamic(() => import('@/components/BudgetModal').then((m) => m.BudgetModal), { ssr: false });
import { CategoryIcon } from '@/components/CategoryIcon';
import { toast } from 'sonner';

/** Budget bar: the filled part shows what is spent, the empty part what is left, both as numbers inside the bar. */
function BudgetBar({ spentLabel, leftLabel, percent, danger }: { spentLabel: string; leftLabel: string; percent: number; danger: boolean }) {
  const fillBg = danger ? 'var(--destructive, #e5484d)' : 'var(--color-accent)';
  const onFill = danger ? '#fff' : 'var(--color-on-accent)';
  const fillRoomy = percent >= 24; // enough room for the spent number inside the fill
  const trackRoomy = 100 - percent >= 24; // enough room for the left number inside the empty part
  const label: React.CSSProperties = { position: 'absolute', top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' };
  return (
    <div role="img" aria-label={`${spentLabel} / ${leftLabel}`} style={{ position: 'relative', height: 30, borderRadius: 999, background: 'var(--color-background-muted)', overflow: 'hidden' }}>
      <div style={{ width: `${percent}%`, height: '100%', borderRadius: 999, background: fillBg, transition: 'width .4s ease' }} />
      <span style={{ ...label, left: fillRoomy ? 12 : `calc(${percent}% + 10px)`, color: fillRoomy ? onFill : 'var(--color-text-primary)' }}>{spentLabel}</span>
      <span style={{ ...label, right: 12, color: trackRoomy ? 'var(--color-text-primary)' : onFill }}>{leftLabel}</span>
    </div>
  );
}

function Stat({ label, value, note, noteColor, action }: { label: string; value: string; note?: string; noteColor?: 'secondary' | 'accent'; action?: React.ReactNode }) {
  return (
    <VStack gap={1} align="start">
      <HStack gap={2} align="center">
        <Text type="supporting" color="secondary">{label}</Text>
        {action}
      </HStack>
      <Text size="3xl" weight="semibold" hasTabularNumbers>{value}</Text>
      {note ? <Text type="supporting" color={noteColor ?? 'secondary'}>{note}</Text> : null}
    </VStack>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isHydrated, locale, setLocale, theme, setTheme } = useAppStore();
  const t = translations[locale];


  const [categories, setCategories] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any | null>(null);
  const [monthlyTrends, setMonthlyTrends] = useState<any[]>([]);
  const [dailyTrends, setDailyTrends] = useState<any[]>([]);
  const [trajectoryFilter, setTrajectoryFilter] = useState<'week' | '3m' | '6m' | 'year' | 'all'>('week');
  const [transactionDays, setTransactionDays] = useState<'7' | '15' | '30'>('7');
  const [transactionCount, setTransactionCount] = useState<number>(0);

  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isBudgetOpen, setIsBudgetOpen] = useState(false);

  const [currentDateTime, setCurrentDateTime] = useState<string>('');

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      const c = JSON.parse(sessionStorage.getItem('khoroch_dash') || 'null');
      if (c) {
        setDashboardData(c.dashboardData);
        setMonthlyTrends(c.monthlyTrends); setDailyTrends(c.dailyTrends);
      }
    } catch {}
    fetchDashboardData();
  }, [user, isHydrated]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      };
      setCurrentDateTime(now.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, [locale]);

  const fetchTransactionCount = async (days: string) => {
    try {
      const now = new Date();
      const pastDate = new Date();
      pastDate.setDate(now.getDate() - parseInt(days, 10));
      const startDateStr = pastDate.toISOString().split('T')[0];
      const res: any = await api.get(`/expenses?startDate=${startDateStr}&limit=1`);
      setTransactionCount(res.data?.meta?.totalItems || 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTransactionCount(transactionDays);
    }
  }, [user, transactionDays]);

  // Only the add/voice/receipt modals need these, so load them on first open instead of on every page load.
  const openModal = (open: (v: boolean) => void) => {
    open(true);
    if (categories.length) return;
    Promise.all([api.get('/categories'), api.get('/payment-methods')])
      .then(([c, pm]: any[]) => { setCategories(c.data || []); setPaymentMethods(pm.data || []); })
      .catch(console.error);
  };

  const fetchDashboardData = async () => {
    try {
      const weekAgo = new Date(Date.now() - 6 * 864e5).toISOString().split('T')[0]; // the chart only shows 7 days
      const [dashRes, monthlyTrendRes, dailyTrendRes]: any = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/analytics/trends?period=monthly'),
        api.get(`/analytics/trends?period=daily&startDate=${weekAgo}`),
      ]);

      setDashboardData(dashRes.data || null);
      setMonthlyTrends(monthlyTrendRes.data || []);
      setDailyTrends(dailyTrendRes.data || []);
      sessionStorage.setItem('khoroch_dash', JSON.stringify({
        dashboardData: dashRes.data || null,
        monthlyTrends: monthlyTrendRes.data || [], dailyTrends: dailyTrendRes.data || [],
      }));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data');
    }
  };

  const getFilteredTrendsData = () => {
    if (trajectoryFilter === 'week') {
      return dailyTrends.slice(-7);
    }
    if (trajectoryFilter === '3m') {
      return monthlyTrends.slice(-3);
    }
    if (trajectoryFilter === '6m') {
      return monthlyTrends.slice(-6);
    }
    if (trajectoryFilter === 'year') {
      return monthlyTrends.slice(-12);
    }
    return monthlyTrends;
  };

  const formatMonthLabel = (period: string) => {
    if (!period) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
      const d = new Date(period);
      return d.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'short' });
    }
    if (/^\d{4}-\d{2}$/.test(period)) {
      const monthNum = parseInt(period.split('-')[1], 10);
      const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthsBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
      if (monthNum >= 1 && monthNum <= 12) {
        return locale === 'bn' ? monthsBn[monthNum - 1] : monthsEn[monthNum - 1];
      }
    }
    return period;
  };

  const formatFullPeriodLabel = (period: string) => {
    if (!period) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
      const d = new Date(period);
      return d.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
    }
    if (/^\d{4}-\d{2}$/.test(period)) {
      const [year, m] = period.split('-');
      const monthNum = parseInt(m, 10);
      const fullMonthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const fullMonthsBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
      const name = locale === 'bn' ? fullMonthsBn[monthNum - 1] : fullMonthsEn[monthNum - 1];
      const yr = locale === 'bn' ? toBengaliNumber(year) : year;
      return `${name} ${yr}`;
    }
    return period;
  };

  const formatRelativeDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!isHydrated || !user) {
    return (
      <Stack align="center" justify="center" minHeight="100vh">
        <Text color="secondary">…</Text>
      </Stack>
    );
  }

  const budget = dashboardData?.budget || { startingBalance: 0, totalSpent: 0, remainingBalance: 0, spendingPercentage: 0 };
  const topCategories = dashboardData?.topCategories || [];
  const recentExpenses = (dashboardData?.recentExpenses || []).slice(0, 4);
  const bn = locale === 'bn';
  const num = (n: number | string) => (bn ? toBengaliNumber(n) : String(n));
  const over = budget.remainingBalance < 0;
  const used = Math.min(100, Math.max(0, budget.spendingPercentage || 0));

  const getGreeting = () => {
    const hour = new Date().getHours();
    const name = formatFirstName(user?.firstName, locale);
    const suffix = name ? `, ${name}` : '';
    if (bn) return `${hour < 12 ? 'শুভ সকাল' : hour < 17 ? 'শুভ অপরাহ্ন' : 'শুভ সন্ধ্যা'}${suffix}`;
    return `${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}${suffix}`;
  };

  return (
    <div className="lg:h-screen lg:overflow-hidden flex" style={{ background: 'var(--color-background-body)', color: 'var(--color-text-primary)' }}>
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto">
        <main className="mx-auto w-full flex flex-col gap-4 px-4 sm:px-8 pt-5 pb-24 sm:py-7 lg:h-full" style={{ maxWidth: 1280 }}>
          {/* Header */}
          <HStack justify="between" align="end" wrap="wrap" gap={4}>
            <HStack gap={4} align="center">
              <Avatar name={user?.firstName || 'U'} src={user?.avatarUrl || undefined} size={40} />
              <VStack gap={0.5} align="start">
                <Text as="h1" size="2xl" weight="medium">{getGreeting()}</Text>
                <Text color="secondary">{currentDateTime}</Text>
              </VStack>
            </HStack>
            <HStack gap={2} align="center" wrap="wrap">
              <IconButton label={bn ? 'English' : 'বাংলা'} icon={<Translate size={18} />} variant="ghost" onClick={() => setLocale(bn ? 'en' : 'bn')} />
              <IconButton label="Theme" icon={theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />} variant="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
              <Button label={bn ? 'ভয়েস' : 'Voice'} icon={<Microphone size={16} />} onClick={() => openModal(setIsVoiceOpen)} />
              <Button label={t.uploadReceipt} icon={<UploadSimple size={16} />} onClick={() => openModal(setIsReceiptOpen)} />
              <Button label={t.addExpense} icon={<Plus size={16} />} variant="primary" onClick={() => openModal(setIsAddOpen)} />
            </HStack>
          </HStack>

          {/* Key figures */}
          <div className="dash-panel"><VStack gap={4}>
            <Grid columns={{ minWidth: 200, max: 4 }} gap={6}>
              <Stat label={t.totalSpent} value={formatMoney(budget.totalSpent, locale)} note={`${num(budget.spendingPercentage)}% ${t.budgetUtilized}`} />
              <Stat
                label={t.monthlyBudget}
                value={formatMoney(budget.startingBalance, locale)}
                action={<Link label={t.adjust} onClick={() => setIsBudgetOpen(true)}>{t.adjust}</Link>}
              />
              <Stat label={t.remainingBalance} value={formatMoney(budget.remainingBalance, locale)} note={over ? t.exceeded : t.available} noteColor={over ? undefined : 'accent'} />
              <VStack gap={1} align="start">
                <HStack gap={2} align="center">
                  <Text type="supporting" color="secondary">{bn ? 'মোট লেনদেন' : 'Total Transactions'}</Text>
                </HStack>
                <Text size="3xl" weight="semibold" hasTabularNumbers>{num(transactionCount)}</Text>
                <SegmentedControl label="Range" size="sm" value={transactionDays} onChange={(v) => setTransactionDays(v as '7' | '15' | '30')}>
                  <SegmentedControlItem value="7" label={bn ? '৭ দিন' : '7d'} />
                  <SegmentedControlItem value="15" label={bn ? '১৫ দিন' : '15d'} />
                  <SegmentedControlItem value="30" label={bn ? '৩০ দিন' : '30d'} />
                </SegmentedControl>
              </VStack>
            </Grid>
            <BudgetBar percent={used} danger={over || used >= 90} spentLabel={formatMoney(budget.totalSpent, locale)} leftLabel={formatMoney(budget.remainingBalance, locale)} />
          </VStack></div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1" style={{ minHeight: 260 }}>
            <div className="dash-panel flex flex-col min-h-0"><VStack gap={3} align="stretch" className="flex-1 min-h-0">
              <HStack justify="between" align="center">
                <Text as="h2" size="lg" weight="semibold">{t.categoryBreakdown}</Text>
                <Text type="supporting" color="secondary">{t.thisMonth}</Text>
              </HStack>
              {topCategories.length === 0 ? (
                <Text color="secondary">{bn ? 'কোনো ক্যাটাগরি তথ্য নেই' : 'No category data'}</Text>
              ) : (
                <HStack gap={4} align="center" wrap="wrap" className="flex-1 min-h-0">
                  <div className="h-[230px] w-full max-w-[300px] mx-auto sm:mx-0 lg:h-full lg:w-auto" style={{ aspectRatio: '1.3 / 1', maxHeight: 280 }}>
                    <CategoryDonut data={topCategories} locale={locale} bn={bn} num={num} />
                  </div>
                  <VStack gap={2} align="stretch" className="flex-1 min-w-[150px]">
                    {topCategories.map((cat: any, i: number) => (
                      <HStack key={cat.categoryName} justify="between" align="center" gap={3} className="min-w-0">
                        <HStack gap={2} align="center" className="min-w-0">
                          <span style={{ color: SERIES[i % SERIES.length], display: "inline-flex" }}><CategoryIcon name={cat.categoryName} icon={cat.categoryIcon} color="currentColor" size={18} /></span>
                          <span className="min-w-0"><Text maxLines={1}>{bn ? cat.categoryNameBn || cat.categoryName : cat.categoryName}</Text></span>
                        </HStack>
                        <span style={{ whiteSpace: 'nowrap' }}><Text weight="medium" hasTabularNumbers>{formatMoney(cat.totalSpent, locale)}</Text></span>
                      </HStack>
                    ))}
                  </VStack>
                </HStack>
              )}
            </VStack></div>

            <div className="dash-panel flex flex-col min-h-0"><VStack gap={3} align="stretch" className="flex-1 min-h-0">
              <HStack justify="between" align="center" wrap="wrap" gap={2}>
                <Text as="h2" size="lg" weight="semibold">{t.spendingAmount}</Text>
                <SegmentedControl label="Range" size="sm" value={trajectoryFilter} onChange={(v) => setTrajectoryFilter(v as typeof trajectoryFilter)}>
                  <SegmentedControlItem value="week" label={bn ? '৭ দিন' : '7d'} />
                  <SegmentedControlItem value="3m" label={bn ? '৩ মাস' : '3m'} />
                  <SegmentedControlItem value="6m" label={bn ? '৬ মাস' : '6m'} />
                  <SegmentedControlItem value="year" label={bn ? '১ বছর' : '1y'} />
                  <SegmentedControlItem value="all" label={bn ? 'সব' : 'All'} />
                </SegmentedControl>
              </HStack>
              <div className="h-[220px] lg:h-auto lg:flex-1 min-h-0" style={{ width: '100%' }}>
                <TrendBars data={getFilteredTrendsData()} locale={locale} bn={bn} formatMonthLabel={formatMonthLabel} formatFullPeriodLabel={formatFullPeriodLabel} />
              </div>
            </VStack></div>
          </div>

          {/* Recent expenses */}
          <div className="dash-panel"><VStack gap={3} align="stretch">
            <HStack justify="between" align="center">
              <Text as="h2" size="lg" weight="semibold">{t.recentExpenses}</Text>
              <Link href="/expenses">{t.viewAll}</Link>
            </HStack>
            <Table
              data={recentExpenses}
              idKey="id"
              density="compact"
              dividers="none"
              hasHover
              emptyState={<Text color="secondary">{t.noExpenses}</Text>}
              columns={[
                { key: 'merchant', header: bn ? 'বিবরণ' : 'Description', renderCell: (e: any) => (<HStack gap={3} align="center"><span style={{ color: 'var(--color-text-accent)', display: 'inline-flex' }}><CategoryIcon name={e.categoryName || e.category?.name || 'General'} icon={e.categoryIcon || e.category?.icon} color="currentColor" size={20} /></span><Text maxLines={1}>{e.merchant || e.description}</Text></HStack>) },
                {
                  key: 'category',
                  header: bn ? 'ক্যাটাগরি' : 'Category',
                  renderCell: (e: any) => {
                    const en = e.categoryName || e.category?.name || 'General';
                    return <Text color="secondary">{bn ? e.categoryNameBn || e.category?.nameBn || en : en}</Text>;
                  },
                },
                { key: 'expenseDate', header: bn ? 'তারিখ' : 'Date', renderCell: (e: any) => <Text color="secondary">{formatRelativeDate(e.expenseDate)}</Text> },
                { key: 'amount', header: bn ? 'পরিমাণ' : 'Amount', align: 'end', renderCell: (e: any) => <Text weight="medium" hasTabularNumbers>{formatMoney(e.amount, locale)}</Text> },
              ]}
            />
          </VStack></div>
        </main>
      </div>

      <VoiceModal isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} onSuccess={fetchDashboardData} categories={categories} paymentMethods={paymentMethods} />
      <ReceiptModal isOpen={isReceiptOpen} onClose={() => setIsReceiptOpen(false)} onSuccess={fetchDashboardData} categories={categories} paymentMethods={paymentMethods} />
      <AddExpenseModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onSuccess={fetchDashboardData} categories={categories} paymentMethods={paymentMethods} />
      <BudgetModal isOpen={isBudgetOpen} onClose={() => setIsBudgetOpen(false)} onSuccess={fetchDashboardData} currentBudget={budget.startingBalance} />
    </div>
  );
}
