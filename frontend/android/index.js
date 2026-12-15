/**
 * @format
 */

import { AppRegistry } from 'react-native';
import notifee, { EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from './App';
import { name as appName } from './app.json';
import { loadActive } from './src/storage';
import { scheduleReminder } from './src/reminders';

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === EventType.DELIVERED && detail.notification?.id === 'dose-daily') {
    const active = await loadActive();
    const enabled = (await AsyncStorage.getItem('dose.remind')) === 'true';
    await scheduleReminder(active, enabled);
  }
});

AppRegistry.registerComponent(appName, () => App);
