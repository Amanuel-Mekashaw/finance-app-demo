import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useAppTheme} from '../theme';

export function Backdrop() {
  const theme = useAppTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.orb, styles.orbOne, {backgroundColor: theme.colors.accentSoft}]} />
      <View style={[styles.orb, styles.orbTwo, {backgroundColor: theme.colors.surfaceAlt}]} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 999,
    opacity: 0.6,
  },
  orbOne: {
    top: -80,
    right: -80,
  },
  orbTwo: {
    bottom: -120,
    left: -60,
  },
});
