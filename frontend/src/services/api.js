import { Capacitor } from '@capacitor/core';
import {
  STORAGE_KEY,
  createEmptyState,
  auditPenaltiesAndSync,
  getNow,
  toDateStr,
  timeToMins,
  getHabitStartDateStr,
  addDaysToDateStr,
  getHabitStatusForDate,
  addPenaltyIfUnique,
} from '../utils/chronoEngine';

const API_BASE = '/api';

function saveLocal(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createEmptyState();
      saveLocal(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const state = {
      habits: (parsed.habits || []).map((habit) => ({
        ...habit,
        requiresRevision: habit.requiresRevision === true,
      })),
      checkins: parsed.checkins || [],
      revisions: parsed.revisions || [],
      holidays: parsed.holidays || [],
      penalties: parsed.penalties || [],
      selectedCalDate: parsed.selectedCalDate || toDateStr(getNow()),
      calMonthOffset: parsed.calMonthOffset || 0,
      revFilter: parsed.revFilter || 'ALL',
    };
    if (auditPenaltiesAndSync(state)) saveLocal(state);
    return state;
  } catch {
    const fresh = createEmptyState();
    saveLocal(fresh);
    return fresh;
  }
}

async function request(path, options = {}) {
  if (Capacitor.isNativePlatform()) {
    throw new Error('The standalone app uses local storage without a backend.');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.state = data.state;
    throw err;
  }
  return data;
}

export async function fetchInitialState() {
  try {
    const state = await request('/state');
    saveLocal(state);
    return { state, backendConnected: true };
  } catch {
    return { state: loadLocal(), backendConnected: false };
  }
}

export async function createHabit(payload, currentState) {
  try {
    const data = await request('/habits', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveLocal(data.state);
    return { state: data.state, backendConnected: true };
  } catch (err) {
    if (err.status) throw err;
    const next = structuredClone(currentState);
    if (timeToMins(payload.endTime) <= timeToMins(payload.startTime)) {
      throw new Error('End time must be after start time.');
    }
    const now = getNow();
    next.habits.push({
      id: `h-${Date.now()}`,
      name: payload.name.trim(),
      startTime: payload.startTime,
      endTime: payload.endTime,
      requiresRevision: payload.requiresRevision === true,
      createdDateStr: getHabitStartDateStr(payload.endTime, now),
    });
    next.habits.sort((a, b) => timeToMins(a.startTime) - timeToMins(b.startTime));
    saveLocal(next);
    return { state: next, backendConnected: false };
  }
}

export async function updateHabit(habitId, payload, currentState) {
  try {
    const data = await request(`/habits/${encodeURIComponent(habitId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    saveLocal(data.state);
    return { state: data.state, backendConnected: true };
  } catch (err) {
    if (err.status) throw err;
    const next = structuredClone(currentState);
    if (timeToMins(payload.endTime) <= timeToMins(payload.startTime)) {
      throw new Error('End time must be after start time.');
    }
    const habit = next.habits.find((h) => h.id === habitId);
    if (!habit) throw new Error('Habit not found.');
    const now = getNow();
    const status = getHabitStatusForDate(next, habit, toDateStr(now), now);
    const timeChanged = payload.startTime !== habit.startTime || payload.endTime !== habit.endTime;
    const wasMissed = next.penalties.some(
      (penalty) =>
        penalty.key.startsWith('miss-habit-') && penalty.key.endsWith(`-${habit.id}`)
    );
    if ((status.state === 'NOT_COMPLETE' || wasMissed) && timeChanged) {
      throw new Error('Habit times cannot be changed after it is marked Not Complete.');
    }
    const trimmed = payload.name.trim();
    habit.name = trimmed;
    habit.startTime = payload.startTime;
    habit.endTime = payload.endTime;
    habit.requiresRevision = payload.requiresRevision === true;
    next.checkins.forEach((c) => {
      if (c.habitId === habitId) c.habitName = trimmed;
    });
    next.revisions.forEach((r) => {
      if (r.habitId === habitId) r.habitName = trimmed;
    });
    next.habits.sort((a, b) => timeToMins(a.startTime) - timeToMins(b.startTime));
    saveLocal(next);
    return { state: next, backendConnected: false };
  }
}

export async function deleteHabitById(habitId, currentState) {
  try {
    const data = await request(`/habits/${encodeURIComponent(habitId)}`, {
      method: 'DELETE',
    });
    saveLocal(data.state);
    return { state: data.state, backendConnected: true };
  } catch (err) {
    if (err.status) throw err;
    const next = structuredClone(currentState);
    const habitRevisionIds = new Set(
      next.revisions.filter((revision) => revision.habitId === habitId).map((revision) => revision.id)
    );
    next.habits = next.habits.filter((h) => h.id !== habitId);
    next.checkins = next.checkins.filter((checkin) => checkin.habitId !== habitId);
    next.revisions = next.revisions.filter((revision) => revision.habitId !== habitId);
    next.penalties = next.penalties.filter((penalty) => {
      if (
        penalty.key.startsWith('miss-habit-') &&
        penalty.key.endsWith(`-${habitId}`)
      ) {
        return false;
      }
      return !(
        penalty.key.startsWith('miss-rev-') &&
        habitRevisionIds.has(penalty.key.slice('miss-rev-'.length))
      );
    });
    saveLocal(next);
    return { state: next, backendConnected: false };
  }
}

export async function submitCheckin(payload, currentState) {
  try {
    const data = await request('/checkins', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveLocal(data.state);
    return { state: data.state, backendConnected: true };
  } catch (err) {
    if (err.status) throw err;
    const next = structuredClone(currentState);
    const now = getNow();
    const todayStr = toDateStr(now);
    const habit = next.habits.find((h) => h.id === payload.habitId);
    if (!habit) throw new Error('Habit not found.');
    const status = getHabitStatusForDate(next, habit, todayStr, now);
    if (status.state !== 'ACTIVE_WINDOW') {
      auditPenaltiesAndSync(next);
      saveLocal(next);
      const e = new Error('Completion is available only during the 15 minutes after the habit ends.');
      e.state = next;
      throw e;
    }
    const cleanedDetails = (payload.detailsList || []).map((d) => d.trim()).filter(Boolean);
    const ciId = `ci-${Date.now()}`;
    next.checkins.unshift({
      id: ciId,
      habitId: habit.id,
      habitName: habit.name,
      dateStr: todayStr,
      completedAt: now.toISOString(),
      detailsList: cleanedDetails,
      whatLearned: payload.whatLearned.trim(),
    });
    if (habit.requiresRevision === true) [1, 4, 7].forEach((interval) => {
      next.revisions.push({
        id: `rev-${ciId}-${interval}`,
        checkinId: ciId,
        habitId: habit.id,
        habitName: habit.name,
        topic: payload.whatLearned.trim(),
        detailsList: cleanedDetails,
        intervalDays: interval,
        dueDateStr: addDaysToDateStr(todayStr, interval),
        status: 'pending',
        completedAt: null,
      });
    });
    saveLocal(next);
    return { state: next, backendConnected: false };
  }
}

export async function completeRevision(revId, currentState) {
  try {
    const data = await request(`/revisions/${encodeURIComponent(revId)}/complete`, {
      method: 'POST',
    });
    saveLocal(data.state);
    return { state: data.state, backendConnected: true };
  } catch (err) {
    if (err.status) throw err;
    const next = structuredClone(currentState);
    const todayStr = toDateStr(getNow());
    const rev = next.revisions.find((r) => r.id === revId);
    if (!rev || rev.status === 'completed') return { state: next, backendConnected: false };
    if (rev.dueDateStr !== todayStr) {
      throw new Error('Only today’s scheduled revisions can be marked complete.');
    }
    rev.status = 'completed';
    rev.completedAt = getNow().toISOString();
    saveLocal(next);
    return { state: next, backendConnected: false };
  }
}

export async function declareHoliday(payload, currentState) {
  try {
    const data = await request('/holidays', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveLocal(data.state);
    return {
      state: data.state,
      holiday: data.holiday,
      usedInMonth: data.usedInMonth,
      backendConnected: true,
    };
  } catch (err) {
    if (err.status) throw err;
    const next = structuredClone(currentState);
    const now = getNow();
    const { dateStr, reason } = payload;
    const [y, m, d] = dateStr.split('-').map(Number);
    const targetStart = new Date(y, m - 1, d, 0, 0, 0);
    const hoursAhead = (targetStart.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursAhead < 24) {
      throw new Error('Holidays must be scheduled at least 24 hours in advance.');
    }
    if (next.holidays.some((h) => h.dateStr === dateStr)) {
      throw new Error('A holiday is already scheduled for that date.');
    }
    const monthPrefix = dateStr.slice(0, 7);
    const usedInMonth = next.holidays.filter((h) => h.dateStr.startsWith(monthPrefix)).length;
    const exceededCap = usedInMonth >= 4;
    const holiday = {
      id: `hol-${Date.now()}`,
      dateStr,
      reason: reason.trim(),
      declaredAt: toDateStr(now),
      exceededCap,
    };
    next.holidays.push(holiday);
    if (exceededCap) {
      addPenaltyIfUnique(
        next,
        `hol-cap-${dateStr}`,
        `Exceeded monthly holiday quota on ${dateStr}`,
        dateStr
      );
    }
    saveLocal(next);
    return { state: next, holiday, usedInMonth: usedInMonth + 1, backendConnected: false };
  }
}

export async function syncAudit(currentState) {
  try {
    const data = await request('/audit', { method: 'POST' });
    saveLocal(data.state);
    return { changed: data.changed, state: data.state, backendConnected: true };
  } catch {
    const next = structuredClone(currentState);
    const changed = auditPenaltiesAndSync(next);
    if (changed) saveLocal(next);
    return { changed, state: next, backendConnected: false };
  }
}
