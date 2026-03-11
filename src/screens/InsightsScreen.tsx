import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SectionHeader} from '../components/SectionHeader';
import {BarChart} from '../components/BarChart';
import {StatCard} from '../components/StatCard';
import {SmsNative, DailySeriesPoint, DashboardStats} from '../native/SmsNative';
import {useAppTheme} from '../theme';
import {formatCurrency} from '../utils/format';

export function InsightsScreen() {
  const theme = useAppTheme();
  const [series, setSeries] = useState<DailySeriesPoint[]>([]);
  const [stats, setStats] = useState<DashboardStats | undefined>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([SmsNative.getMonthlySeries(12), SmsNative.getDashboard(120)])
      .then(([months, dash]) => {
        setSeries(months);
        setStats(dash.stats);
      })
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load insights'));
  }, []);

  const barData = series.map((m, idx) => ({
    label: m.period,
    value: m.debit + m.credit,
    color: idx % 2 === 0 ? theme.colors.chartC : theme.colors.chartD,
  }));

  return (
    <ScrollView style={{backgroundColor: theme.colors.background}} contentContainerStyle={styles.content}>
      <SectionHeader title="Insights" subtitle="12 month trend" />
      {error ? <Text style={{color: theme.colors.danger}}>{error}</Text> : null}

      <View style={styles.grid}>
        <StatCard label="Total Volume" value={formatCurrency((stats?.totals.debit || 0) + (stats?.totals.credit || 0))} />
        <StatCard label="Largest Txn" value={formatCurrency(stats?.largest?.amount || 0)} />
      </View>

      <View style={styles.grid}>
        <StatCard label="Net Flow" value={formatCurrency(stats?.totals.net || 0)} tone="accent" />
        <StatCard label="Fees + VAT" value={formatCurrency((stats?.totals.fees || 0) + (stats?.totals.vat || 0))} tone="warning" />
      </View>

      <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
        <Text style={[styles.cardTitle, {color: theme.colors.textPrimary}]}>Monthly Volume</Text>
        <BarChart data={barData} height={160} />
      </View>

      <View style={[styles.card, {backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border}]}> 
        <Text style={[styles.cardTitle, {color: theme.colors.textPrimary}]}>Signal Summary</Text>
        <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
          Total transactions: {stats?.counts.transactions ?? 0}
        </Text>
        <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
          Debit vs Credit: {stats?.counts.debit ?? 0} / {stats?.counts.credit ?? 0}
        </Text>
        <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
          Unknown direction: {stats?.counts.unknown ?? 0}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    gap: 16,
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'sans-serif-medium',
  },
  cardSub: {
    fontSize: 12,
  },
});
