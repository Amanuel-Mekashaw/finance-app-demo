import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useAppTheme} from '../theme';

export function Sparkline({points, height = 36}: {points: number[]; height?: number}) {
  const theme = useAppTheme();
  const max = Math.max(...points, 1);
  return (
    <View style={[styles.container, {height}]}> 
      {points.map((v, idx) => {
        const h = Math.max((v / max) * height, 2);
        return <View key={idx} style={[styles.point, {height: h, backgroundColor: theme.colors.chartA}]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  point: {
    flex: 1,
    borderRadius: 2,
  },
});
