import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SectionHeader} from '../components/SectionHeader';
import {TxnTable} from '../components/TxnTable';
import {SmsNative, TransactionRow} from '../native/SmsNative';
import {useAppTheme} from '../theme';

export function TransactionsScreen() {
  const theme = useAppTheme();
  const [data, setData] = useState<TransactionRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    SmsNative.getTransactions(200, 0)
      .then(setData)
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load transactions'));
  }, []);

  return (
    <ScrollView style={{backgroundColor: theme.colors.background}} contentContainerStyle={styles.content}>
      <SectionHeader title="Transactions" subtitle="Latest 200" />
      {error ? <Text style={{color: theme.colors.danger}}>{error}</Text> : null}
      <TxnTable data={data} />
      {data.length === 0 ? (
        <View style={[styles.empty, {borderColor: theme.colors.border}]}> 
          <Text style={{color: theme.colors.textSecondary}}>No transactions found yet.</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    gap: 16,
  },
  empty: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
});
