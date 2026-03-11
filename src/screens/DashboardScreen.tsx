import React from 'react';
import {ScrollView, StyleSheet, Text, View, Pressable} from 'react-native';
import {useSmsSync} from '../hooks/useSmsSync';
import {useAppTheme} from '../theme';
import {Backdrop} from '../components/Backdrop';
import {SectionHeader} from '../components/SectionHeader';
import {StatCard} from '../components/StatCard';
import {BarChart} from '../components/BarChart';
import {Sparkline} from '../components/Sparkline';
import {formatCurrency, formatDate} from '../utils/format';

export function DashboardScreen() {
  const theme = useAppTheme();
  const {loading, error, stats, daily, topProviders, refresh, sync} = useSmsSync(30);

  const dailyBars = (daily || []).slice(-10).map((d, idx) => ({
    label: d.period,
    value: Math.max(d.debit, d.credit),
    color: idx % 2 === 0 ? theme.colors.chartA : theme.colors.chartB,
  }));

  const spark = (daily || []).slice(-14).map(d => d.credit - d.debit);

  return (
    <View style={[styles.root, {backgroundColor: theme.colors.background}]}> 
      <Backdrop />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <SectionHeader title="Financial Pulse" subtitle="SMS-Only, Local" />
          <Pressable onPress={refresh} style={[styles.syncButton, {borderColor: theme.colors.border}]}> 
            <Text style={[styles.syncText, {color: theme.colors.textSecondary}]}>Sync</Text>
          </Pressable>
        </View>

        {error ? (
          <Text style={{color: theme.colors.danger}}>{error}</Text>
        ) : null}

        <View style={styles.grid}>
          <StatCard
            label="Spent"
            value={formatCurrency(stats?.totals.debit || 0)}
            hint={`${stats?.counts.debit || 0} debits`}
            tone="danger"
          />
          <StatCard
            label="Received"
            value={formatCurrency(stats?.totals.credit || 0)}
            hint={`${stats?.counts.credit || 0} credits`}
            tone="success"
          />
        </View>

        <View style={styles.grid}>
          <StatCard
            label="Net"
            value={formatCurrency(stats?.totals.net || 0)}
            hint={`Fees ${formatCurrency(stats?.totals.fees || 0)}`}
            tone="accent"
          />
          <StatCard
            label="Avg / Day"
            value={formatCurrency((stats?.totals.debit || 0) / 30)}
            hint={`VAT ${formatCurrency(stats?.totals.vat || 0)}`}
            tone="warning"
          />
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
          <Text style={[styles.cardTitle, {color: theme.colors.textPrimary}]}>Daily Momentum</Text>
          <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>Last 10 days</Text>
          <BarChart data={dailyBars} />
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.cardTitle, {color: theme.colors.textPrimary}]}>Net Flow</Text>
              <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>Credits minus debits</Text>
            </View>
            <Sparkline points={spark.length ? spark : [0, 1, 0.8, 1.2]} />
          </View>
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
          <Text style={[styles.cardTitle, {color: theme.colors.textPrimary}]}>Top Providers</Text>
          {(topProviders || []).slice(0, 4).map(p => (
            <View key={p.provider} style={styles.providerRow}>
              <Text style={[styles.providerName, {color: theme.colors.textPrimary}]}>{p.provider}</Text>
              <Text style={[styles.providerValue, {color: theme.colors.textSecondary}]}>
                {formatCurrency(p.debit + p.credit)}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border}]}> 
          <Text style={[styles.cardTitle, {color: theme.colors.textPrimary}]}>Sync Status</Text>
          <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
            Last sync: {sync?.lastSyncMs ? formatDate(sync.lastSyncMs) : '—'}
          </Text>
          <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>New messages: {sync?.newMessages ?? 0}</Text>
          <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>New transactions: {sync?.newTransactions ?? 0}</Text>
        </View>

        {loading ? <Text style={{color: theme.colors.textSecondary}}>Loading…</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: 18,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  syncButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  syncText: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  providerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  providerName: {
    fontSize: 13,
  },
  providerValue: {
    fontSize: 12,
  },
});
