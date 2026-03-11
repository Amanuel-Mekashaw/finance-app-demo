import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useAppTheme} from '../theme';

export function SectionHeader({title, subtitle}: {title: string; subtitle?: string}) {
  const theme = useAppTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.title, {color: theme.colors.textPrimary, fontFamily: theme.typography.display}]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, {color: theme.colors.textSecondary}]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 4,
  },
  title: {
    fontSize: 20,
  },
  subtitle: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
