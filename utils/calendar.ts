import * as Calendar from 'expo-calendar';
import moment from 'moment';

/**
 * Parse app date label (e.g. "Wed, 5th Feb" or "Wed, 5th Feb 2025") to a Date.
 * Uses current year if not included.
 */
function parseDateLabel(dateLabel: string): Date {
  const withYear = moment(dateLabel, 'ddd, Do MMM YYYY', true);
  if (withYear.isValid()) return withYear.startOf('day').toDate();
  const noYear = moment(dateLabel, 'ddd, Do MMM', true);
  if (noYear.isValid()) {
    noYear.year(moment().year());
    return noYear.startOf('day').toDate();
  }
  return moment().startOf('day').toDate();
}

/**
 * Request calendar permission. Returns true if granted.
 */
export async function requestCalendarPermission(): Promise<boolean> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  return status === 'granted';
}

/**
 * Add an outfit event to the device calendar (Apple Calendar on iOS, default calendar on Android).
 * On Android the default calendar is often Google Calendar when the user is signed in.
 *
 * @param dateLabel - Date string from the app (e.g. "Wed, 5th Feb" or "Wed, 5th Feb 2025")
 * @param title - Event title (e.g. "Fitpick: Work" or "Fitpick: Outfit planned")
 * @param notes - Optional description (e.g. caption, item types)
 * @returns Event ID if created, or null if permission denied / error
 */
export async function addOutfitToCalendar(
  dateLabel: string,
  title: string,
  notes?: string
): Promise<string | null> {
  const granted = await requestCalendarPermission();
  if (!granted) return null;

  try {
    const defaultCalendar = await Calendar.getDefaultCalendarAsync();
    const startDate = parseDateLabel(dateLabel);
    const endDate = moment(startDate).add(1, 'day').toDate();

    const id = await Calendar.createEventAsync(defaultCalendar.id, {
      title,
      startDate,
      endDate,
      allDay: true,
      notes: notes || undefined,
    });
    return id;
  } catch {
    return null;
  }
}
