import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useAppTheme} from '../theme';

export function StatCard({label, value, hint, tone}: {label: string; value: string; hint?: string; tone?: 'accent' | 'success' | 'warning' | 'danger'}) {
  const theme = useAppTheme();
  const color = tone ? theme.colors[tone] : theme.colors.textPrimary;
  return (
    <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}> 
      <Text style={[styles.label, {color: theme.colors.textSecondary, fontFamily: theme.typography.ui}]}>{label}</Text>
      <Text style={[styles.value, {color, fontFamily: theme.typography.display}]}>{value}</Text>
      {hint ? <Text style={[styles.hint, {color: theme.colors.textSecondary}]}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 96,
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  value: {
    fontSize: 20,
    marginTop: 6,
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
  },
});
