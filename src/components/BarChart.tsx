import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useAppTheme} from '../theme';

export type BarDatum = {label: string; value: number; color?: string};

export function BarChart({data, height = 140}: {data: BarDatum[]; height?: number}) {
  const theme = useAppTheme();
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <View style={[styles.container, {height}]}> 
      {data.map((d, idx) => {
        const barHeight = Math.max((d.value / max) * height, 2);
        return (
          <View key={`${d.label}-${idx}`} style={styles.barWrap}>
            <View
              style={{
                height: barHeight,
                width: 12,
                borderRadius: 999,
                backgroundColor: d.color || theme.colors.chartA,
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  barWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});
