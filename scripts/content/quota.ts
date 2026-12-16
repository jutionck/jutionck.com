// A serialized workflow writes a reservation artifact before each API attempt.
// Include the three local reservations made before the Actions rollout.
export function nextSlot(day: string, names: string[]) {
  const month = day.slice(0, 7);
  const slots = names.filter(n => n.startsWith('claude-slot-' + month + '-'));
  const prior = month === '2026-12' ? 3 : 0;
  const today = slots.filter(n => n.startsWith('claude-slot-' + day + '-')).length
    + (day === '2026-12-16' ? prior : 0);
  if (day >= '2027-04-01') throw new Error('Claude access window closed');
  if (today >= 3) throw new Error('Daily Claude limit reached');
  if (slots.length + prior >= 25) throw new Error('Monthly Claude budget reached');
  return 'claude-slot-' + day + '-' + (today + 1);
}
