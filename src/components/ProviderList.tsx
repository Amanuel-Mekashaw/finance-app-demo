import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {ProviderSummary} from '../native/SmsNative';
import {useAppTheme} from '../theme';
import {formatCurrency} from '../utils/format';

export function ProviderList({data}: {data: ProviderSummary[]}) {
  const theme = useAppTheme();
  return (
    <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
      {data.map((item) => (
        <View key={item.provider} style={[styles.row, {borderBottomColor: theme.colors.border}]}> 
          <View style={styles.meta}>
            <Text style={[styles.provider, {color: theme.colors.textPrimary}]}> {item.provider} </Text>
            <Text style={[styles.count, {color: theme.colors.textSecondary}]}> {item.count} txns </Text>
          </View>
          <View style={styles.amounts}>
            <Text style={[styles.amount, {color: theme.colors.danger}]}>-{formatCurrency(item.debit)}</Text>
            <Text style={[styles.amount, {color: theme.colors.success}]}>+{formatCurrency(item.credit)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  meta: {
    flex: 1,
  },
  provider: {
    fontSize: 14,
    fontFamily: 'sans-serif-medium',
  },
  count: {
    fontSize: 12,
  },
  amounts: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 12,
  },
});
