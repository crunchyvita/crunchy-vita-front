// Christmas theme: shown automatically from 1 December to 6 January (Paris time), every year.
// The order deadline is the last day to order for delivery before Christmas; after it the
// deadline messages disappear on their own.
const ORDER_DEADLINE_DAY = 18; // December

function parisDate(now = new Date()) {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .split('-')
    .map(Number);
  return { year, month, day };
}

export function isChristmasSeason(now) {
  const { month, day } = parisDate(now);
  return month === 12 || (month === 1 && day <= 6);
}

/** "18 décembre" / "18 December" while ordering in time is still possible, otherwise null. */
export function christmasDeadlineLabel(locale, now) {
  const { year, month, day } = parisDate(now);
  if (month !== 12 || day > ORDER_DEADLINE_DAY) return null;
  return new Date(Date.UTC(year, 11, ORDER_DEADLINE_DAY, 12)).toLocaleDateString(locale === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}
