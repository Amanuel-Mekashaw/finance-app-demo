import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import {TransactionRow} from '../native/SmsNative';
import {useAppTheme} from '../theme';
import {formatCurrency, formatDate} from '../utils/format';

export function TxnTable({data}: {data: TransactionRow[]}) {
  const theme = useAppTheme();
  return (
    <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, {color: theme.colors.textSecondary}]}>Date</Text>
        <Text style={[styles.headerCell, {color: theme.colors.textSecondary}]}>Provider</Text>
        <Text style={[styles.headerCell, {color: theme.colors.textSecondary, textAlign: 'right'}]}>Amount</Text>
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        renderItem={({item}) => (
          <View style={[styles.row, {borderBottomColor: theme.colors.border}]}> 
            <Text style={[styles.cell, {color: theme.colors.textPrimary}]}> {formatDate(item.dateMs)} </Text>
            <Text style={[styles.cell, {color: theme.colors.textPrimary}]} numberOfLines={1}> {item.provider} </Text>
            <Text
              style={[
                styles.cell,
                {
                  color: item.direction === 'credit' ? theme.colors.success : theme.colors.danger,
                  textAlign: 'right',
                  fontFamily: theme.typography.ui,
                },
              ]}
            >
              {formatCurrency(item.amount || 0)}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  headerRow: {
    flexDirection: 'row',
    paddingBottom: 8,
  },
  headerCell: {
    flex: 1,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  cell: {
    flex: 1,
    fontSize: 13,
  },
});
