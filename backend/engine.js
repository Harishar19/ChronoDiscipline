// Core ChronoDiscipline v2 Time, 15-Minute Strict Window, Priority Ordering, 1-4-7 Spaced Repetition & Penalty Audit Engine

export function getNow() {
  return new Date();
}

export function toDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateStr(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toDateStr(dt);
}

export function timeToMins(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function getHabitStartDateStr(endTime, nowObj = getNow()) {
  const nowSeconds =
    nowObj.getHours() * 3600 + nowObj.getMinutes() * 60 + nowObj.getSeconds();
  const endSeconds = timeToMins(endTime) * 60;
  const todayStr = toDateStr(nowObj);
  return nowSeconds > endSeconds ? addDaysToDateStr(todayStr, 1) : todayStr;
}

export function formatMinsTo12H(mins) {
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function createEmptyState() {
  return {
    habits: [],
    checkins: [],
    revisions: [],
    holidays: [],
    penalties: [],
    selectedCalDate: toDateStr(getNow()),
    calMonthOffset: 0,
    revFilter: 'ALL',
  };
}

export function getHabitStatusForDate(state, habit, dateStr, nowObj) {
  const todayStr = toDateStr(nowObj);
  const isHoliday = state.holidays.some((h) => h.dateStr === dateStr);
  const checkin = state.checkins.find((c) => c.habitId === habit.id && c.dateStr === dateStr);

  if (checkin) {
    return { state: 'COMPLETED', checkin, label: 'Complete', sortRank: 4 };
  }
  if (isHoliday) {
    return { state: 'HOLIDAY', label: 'Holiday', sortRank: 4 };
  }
  if (habit.createdDateStr && dateStr < habit.createdDateStr) {
    return {
      state: 'UPCOMING',
      label:
        habit.createdDateStr === addDaysToDateStr(todayStr, 1)
          ? 'Starts tomorrow'
          : 'Scheduled',
      sortRank: 3,
    };
  }
  if (dateStr < todayStr) {
    return { state: 'NOT_COMPLETE', label: 'Not Complete', sortRank: 5 };
  }
  if (dateStr > todayStr) {
    return { state: 'UPCOMING', label: 'Scheduled', sortRank: 3 };
  }

  const nowMins = nowObj.getHours() * 60 + nowObj.getMinutes();
  const nowSecsTotal = nowMins * 60 + nowObj.getSeconds();
  const startSecs = timeToMins(habit.startTime) * 60;
  const endSecs = timeToMins(habit.endTime) * 60;
  const windowEndSecs = (timeToMins(habit.endTime) + 15) * 60;

  // Priority 1: Ended within the last 15 minutes and not yet completed -> stays on TOP
  if (nowSecsTotal >= endSecs && nowSecsTotal < windowEndSecs) {
    const remSecs = windowEndSecs - nowSecsTotal;
    const mm = Math.floor(remSecs / 60);
    const ss = remSecs % 60;
    return {
      state: 'ACTIVE_WINDOW',
      remainingFormatted: `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`,
      sortRank: 1,
    };
  }

  // Priority 2: Currently in session
  if (nowSecsTotal >= startSecs && nowSecsTotal < endSecs) {
    const diffMins = Math.ceil((endSecs - nowSecsTotal) / 60);
    return {
      state: 'IN_PROGRESS',
      label: `In Progress (${diffMins}m left)`,
      sortRank: 2,
    };
  }

  // Priority 3: Upcoming later today
  if (nowSecsTotal < startSecs) {
    const diffMins = Math.ceil((startSecs - nowSecsTotal) / 60);
    return {
      state: 'LOCKED_EARLY',
      label: `Starts in ${diffMins}m`,
      sortRank: 3,
    };
  }

  // Priority 5: Past 15-minute grace window without completion -> moves to END of list
  return {
    state: 'NOT_COMPLETE',
    label: 'Not Complete',
    sortRank: 5,
  };
}

export function addPenaltyIfUnique(state, key, reason, dateStr) {
  if (state.penalties.some((p) => p.key === key)) return false;
  state.penalties.push({
    id: `pen-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    key,
    reason,
    dateStr,
    points: 1,
  });
  return true;
}

export function auditPenaltiesAndSync(state) {
  const now = getNow();
  const todayStr = toDateStr(now);
  let changed = false;

  // 1. Check today's habits whose 15-min window expired without completion
  state.habits.forEach((h) => {
    if (h.createdDateStr && h.createdDateStr > todayStr) return;
    const status = getHabitStatusForDate(state, h, todayStr, now);
    if (status.state === 'NOT_COMPLETE') {
      const added = addPenaltyIfUnique(
        state,
        `miss-habit-${todayStr}-${h.id}`,
        `Not complete: ${h.name} (${todayStr})`,
        todayStr
      );
      if (added) changed = true;
    }
  });

  // 2. Check overdue revisions (dueDateStr < todayStr and still pending)
  state.revisions.forEach((rev) => {
    if (rev.status === 'pending' && rev.dueDateStr < todayStr) {
      rev.status = 'missed';
      const added = addPenaltyIfUnique(
        state,
        `miss-rev-${rev.id}`,
        `Incomplete Day +${rev.intervalDays} Revision: "${rev.topic}"`,
        rev.dueDateStr
      );
      if (added) changed = true;
    }
  });

  return changed;
}
