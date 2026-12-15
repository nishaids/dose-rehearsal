import notifee, { AlarmType, AndroidImportance, AndroidVisibility, TriggerType } from '@notifee/react-native';
import type { Installed } from './storage';
import type { Dose } from './api';

const CHANNEL = 'dose-private';
const SLOT_CHANNEL = 'dose-slot';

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

/**
 * Schedule phone reminders for today's open doses:
 * once before the dose (lead minutes), once at the dose time, and once 30 minutes
 * later if the dose is still unconfirmed. Runs again on every reload, so confirmed
 * doses lose their pending triggers. Times are absolute, so the plan time zone wins.
 */
export async function syncDoseReminders(doses: (Dose & { ownerLabel?: string })[] | null, leadMinutes: number, enabled: boolean) {
  try {
    const ids = await notifee.getTriggerNotificationIds();
    for (const id of ids) if (id.startsWith('dose-slot-')) await notifee.cancelTriggerNotification(id);
    if (!doses || !enabled) return;
    const open = doses.filter((dose) => ['pending', 'matched', 'needs_review', 'mismatch'].includes(dose.status));
    if (!open.length) return;
    const permission = await notifee.requestPermission();
    if (permission.authorizationStatus < 2) return;
    await notifee.createChannel({ id: SLOT_CHANNEL, name: 'Dose reminders', importance: AndroidImportance.HIGH, visibility: AndroidVisibility.PRIVATE });
    const now = Date.now() / 1000;
    const lead = Math.max(0, Math.min(120, Math.round(leadMinutes || 0))) * 60;
    for (const dose of open) {
      if (!Number.isFinite(dose.due) || !Number.isFinite(dose.closes)) continue;
      const name = (dose.ownerLabel ? dose.ownerLabel + ' · ' : '') + (dose.medicine.medicine_name_as_written ?? 'your medicine');
      const amount = [dose.medicine.dose_quantity, dose.medicine.dose_unit].filter(Boolean).join(' ');
      const clock = new Date(dose.due * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const events: [string, number, string, string][] = [
        ['before', dose.due - lead, 'Dose coming up', `${name} · ${amount} · at ${clock}`],
        ['due', dose.due, 'Dose time', `${name} · ${amount}. Scan the pack, then confirm.`],
        ['late', dose.due + 30 * 60, 'Dose not confirmed yet', `${name} is still pending. Open the app or ask for help.`],
      ];
      for (const [phase, at, title, body] of events) {
        if (at <= now + 5 || at >= dose.closes) continue;
        await notifee.createTriggerNotification(
          { id: `dose-slot-${dose.id}-${phase}`, title, body, android: { channelId: SLOT_CHANNEL, visibility: AndroidVisibility.PRIVATE, pressAction: { id: 'default' }, smallIcon: 'ic_dose_notification' } },
          { type: TriggerType.TIMESTAMP as const, timestamp: at * 1000, alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE } },
        );
      }
    }
  } catch { /* reminders are best effort on this phone */ }
}
