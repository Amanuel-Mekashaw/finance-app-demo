import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Text} from 'react-native';
import {SectionHeader} from '../components/SectionHeader';
import {ProviderList} from '../components/ProviderList';
import {SmsNative, ProviderSummary} from '../native/SmsNative';
import {useAppTheme} from '../theme';

export function ProvidersScreen() {
  const theme = useAppTheme();
  const [data, setData] = useState<ProviderSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    SmsNative.getProviders()
      .then(setData)
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load providers'));
  }, []);

  return (
    <ScrollView style={{backgroundColor: theme.colors.background}} contentContainerStyle={styles.content}>
      <SectionHeader title="Providers" subtitle="Totals" />
      {error ? <Text style={{color: theme.colors.danger}}>{error}</Text> : null}
      <ProviderList data={data} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    gap: 16,
  },
});
