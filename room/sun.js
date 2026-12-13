const rad = Math.PI / 180;
const cos = (x) => Math.cos(rad * x),
  sin = (x) => Math.sin(rad * x);
const lat = 48.8566,
  lon = 2.3522;
const local = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Europe/Paris',
});

function sunHeight(instant) {
  const d = instant / 86400000 - 10957.5;
  const L = 280.46646 + 0.98564736 * d;
  const g = 357.52911 + 0.98560028 * d;
  const e = 23.43929 - 0.000000356 * d + 0.00256 * cos(125.04 - 0.0529538 * d);
  const a =
    L +
    1.9146 * sin(g) +
    0.01999 * sin(2 * g) +
    0.00029 * sin(3 * g) -
    0.00569 -
    0.00478 * sin(125.04 - 0.0529538 * d);
  const ra = Math.atan2(sin(a) * cos(e), cos(a)) / rad;
  const dec = Math.asin(sin(e) * sin(a)) / rad;
  const angle = 280.46061837 + 360.98564736629 * d + lon - ra;
  return Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(angle)) / rad;
}
function crossing(day, morning) {
  let l = day + (morning ? 0 : 43200000),
    r = l + 43200000;
  for (let i = 0; i < 24; i++) {
    const m = (l + r) / 2;
    if (sunHeight(m) < -0.833 === morning) l = m;
    else r = m;
  }
  return (l + r) / 2;
}
// Recompute at the Paris date change, including summer time and leap days.
const localDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' });
let checked = -1,
  lastDay = '',
  times;
export function sunRow() {
  const now = Date.now(),
    minute = Math.floor(now / 60000);
  if (minute !== checked) {
    checked = minute;
    const day = localDay.format(now);
    if (day !== lastDay) {
      lastDay = day;
      const start = Date.parse(day + 'T00:00:00Z');
      times = [true, false].map((rising) => {
        const stamp = Math.round(crossing(start, rising) / 60000) * 60000;
        const [hour, min] = local.format(stamp).split(':').map(Number);
        return hour * 60 + min;
      });
    }
  }
  return times;
}
