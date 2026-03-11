import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useAppTheme} from '../theme';

const tabs = [
  {key: 'dashboard', label: 'Overview'},
  {key: 'transactions', label: 'Transactions'},
  {key: 'providers', label: 'Providers'},
  {key: 'insights', label: 'Insights'},
] as const;

export type TabKey = typeof tabs[number]['key'];

export function AppTabs({value, onChange}: {value: TabKey; onChange: (v: TabKey) => void}) {
  const theme = useAppTheme();
  return (
    <View style={[styles.container, {backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border}]}> 
      {tabs.map(tab => {
        const active = value === tab.key;
        return (
          <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={styles.tab}>
            <Text
              style={{
                color: active ? theme.colors.accent : theme.colors.textSecondary,
                fontFamily: theme.typography.ui,
                fontSize: 12,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
              }}
            >
              {tab.label}
            </Text>
            {active ? <View style={[styles.activeBar, {backgroundColor: theme.colors.accent}]} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  activeBar: {
    marginTop: 6,
    width: 28,
    height: 3,
    borderRadius: 999,
  },
});
