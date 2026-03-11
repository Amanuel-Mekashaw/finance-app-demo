import React, {useMemo, useState} from 'react';
import {SafeAreaView, StatusBar, StyleSheet, View} from 'react-native';
import {DashboardScreen} from './src/screens/DashboardScreen';
import {TransactionsScreen} from './src/screens/TransactionsScreen';
import {ProvidersScreen} from './src/screens/ProvidersScreen';
import {InsightsScreen} from './src/screens/InsightsScreen';
import {AppTabs} from './src/components/AppTabs';
import {useAppTheme} from './src/theme';

export default function App() {
  const theme = useAppTheme();
  const [tab, setTab] = useState<'dashboard' | 'transactions' | 'providers' | 'insights'>('dashboard');

  const content = useMemo(() => {
    switch (tab) {
      case 'transactions':
        return <TransactionsScreen />;
      case 'providers':
        return <ProvidersScreen />;
      case 'insights':
        return <InsightsScreen />;
      case 'dashboard':
      default:
        return <DashboardScreen />;
    }
  }, [tab]);

  return (
    <SafeAreaView style={[styles.root, {backgroundColor: theme.colors.background}]}
    >
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <View style={styles.body}>{content}</View>
      <AppTabs value={tab} onChange={setTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
});
