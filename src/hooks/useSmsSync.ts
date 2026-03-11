import {useCallback, useEffect, useState} from 'react';
import {PermissionsAndroid, Platform} from 'react-native';
import {SmsNative, SyncResult, DashboardStats, DailySeriesPoint, ProviderSummary} from '../native/SmsNative';

export type DashboardState = {
  loading: boolean;
  error: string | null;
  sync?: SyncResult;
  stats?: DashboardStats;
  daily?: DailySeriesPoint[];
  topProviders?: ProviderSummary[];
};

async function ensureSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.READ_SMS,
    {
      title: 'SMS Access Required',
      message: 'This app reads SMS locally to detect and summarize transactions.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

export function useSmsSync(days = 30): DashboardState & {refresh: () => Promise<void>} {
  const [state, setState] = useState<DashboardState>({loading: true, error: null});

  const refresh = useCallback(async () => {
    setState(prev => ({...prev, loading: true, error: null}));
    try {
      const ok = await ensureSmsPermission();
      if (!ok) {
        setState({loading: false, error: 'SMS permission denied'});
        return;
      }
      await SmsNative.initialize();
      const sync = await SmsNative.syncSms();
      const dashboard = await SmsNative.getDashboard(days);
      setState({
        loading: false,
        error: null,
        sync,
        stats: dashboard.stats,
        daily: dashboard.daily,
        topProviders: dashboard.topProviders,
      });
    } catch (err) {
      setState({loading: false, error: err instanceof Error ? err.message : 'Sync failed'});
    }
  }, [days]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {...state, refresh};
}
