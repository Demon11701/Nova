/** Returns the number of consecutive days (ending today) that have at least one timestamp entry. */
export function calculateStreak(timestamps: number[]): number {
  if (timestamps.length === 0) return 0;

  const uniqueDays = new Set(
    timestamps.map(ts => {
      const d = new Date(ts);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );

  let streak = 0;
  const check = new Date();
  check.setHours(0, 0, 0, 0);

  for (let i = 0; i <= 365; i++) {
    const key = `${check.getFullYear()}-${check.getMonth()}-${check.getDate()}`;
    if (uniqueDays.has(key)) {
      streak++;
      check.setDate(check.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

/** Returns streak of days where at least 1 AM or PM soft-care habit was completed. */
export function calculateHabitsStreak(): number {
  let streak = 0;
  const today = new Date();

  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toDateString();

    const hasAM = (() => {
      const s = localStorage.getItem(`soft_routines_am_${dateStr}`);
      return s ? (JSON.parse(s) as string[]).length > 0 : false;
    })();
    const hasPM = (() => {
      const s = localStorage.getItem(`soft_routines_pm_${dateStr}`);
      return s ? (JSON.parse(s) as string[]).length > 0 : false;
    })();
    const hasLegacy = (() => {
      const s = localStorage.getItem(`soft_routines_${dateStr}`);
      return s ? (JSON.parse(s) as string[]).length > 0 : false;
    })();

    if (hasAM || hasPM || hasLegacy) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
