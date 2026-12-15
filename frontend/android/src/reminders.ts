import notifee, { AlarmType, AndroidImportance, AndroidVisibility, TriggerType } from '@notifee/react-native';
import type { Installed } from './storage';

const CHANNEL = 'dose-private';
export async function scheduleReminder(installed: Installed | null, enabled: boolean) {
  await notifee.cancelTriggerNotification('dose-daily');
  if (!installed || !enabled || installed.plan.status !== 'active' || !installed.plan.clock) return 'No reminder scheduled';
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!['Asia/Kolkata', 'Asia/Calcutta'].includes(zone)) return 'Reminders need the supported Asia/Kolkata time zone';
  await notifee.requestPermission();
  await notifee.createChannel({ id: CHANNEL, name: 'Private reminder', importance: AndroidImportance.DEFAULT, visibility: AndroidVisibility.SECRET });
  const now = new Date();
  const [hour, minute] = installed.plan.clock.split(':').map(Number);
  const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  if (due.getTime() <= now.getTime()) due.setDate(due.getDate() + 1);
  const date = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`;
  if (installed.plan.end && date > installed.plan.end) return 'Plan ends before the next reminder';
  if (installed.plan.start && date < installed.plan.start) {
    const [y, m, d] = installed.plan.start.split('-').map(Number);
    due.setFullYear(y, m - 1, d);
  }
  const trigger = { type: TriggerType.TIMESTAMP as const, timestamp: due.getTime(), alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE } };
  await notifee.createTriggerNotification({ id: 'dose-daily', title: 'Dose Rehearsal', body: 'Open your saved guide', android: { channelId: CHANNEL, visibility: AndroidVisibility.SECRET, pressAction: { id: 'default' }, smallIcon: 'ic_dose_notification' } }, trigger);
  return `Private reminder set for ${installed.plan.clock}`;
}
