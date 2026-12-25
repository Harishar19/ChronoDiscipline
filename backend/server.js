import express from 'express';
import cors from 'cors';
import {
  getNow,
  toDateStr,
  timeToMins,
  getHabitStartDateStr,
  addDaysToDateStr,
  getHabitStatusForDate,
  addPenaltyIfUnique,
  auditPenaltiesAndSync,
  createEmptyState,
} from './engine.js';
import { readState, writeState } from './store.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'chronodiscipline-backend', version: 'v2', timestamp: new Date().toISOString() });
});

// Get full synced state
app.get('/api/state', (req, res) => {
  const state = readState();
  res.json(state);
});

// Create habit (Name, Start Time, End Time)
app.post('/api/habits', (req, res) => {
  const { name, startTime, endTime, requiresRevision = false } = req.body || {};
  if (!name?.trim() || !startTime || !endTime) {
    return res.status(400).json({ error: 'Habit name, startTime, and endTime are required.' });
  }
  if (timeToMins(endTime) <= timeToMins(startTime)) {
    return res.status(400).json({ error: 'End time must be after start time.' });
  }

  const state = readState();
  const now = getNow();
  const newHabit = {
    id: `h-${Date.now()}`,
    name: String(name).trim(),
    startTime,
    endTime,
    requiresRevision: requiresRevision === true,
    createdDateStr: getHabitStartDateStr(endTime, now),
  };

  state.habits.push(newHabit);
  state.habits.sort((a, b) => timeToMins(a.startTime) - timeToMins(b.startTime));
  writeState(state);

  res.status(201).json({ habit: newHabit, state });
});

// Edit habit (updates habit + habitName references in checkins & revisions)
app.put('/api/habits/:id', (req, res) => {
  const { id } = req.params;
  const { name, startTime, endTime, requiresRevision } = req.body || {};
  if (!name?.trim() || !startTime || !endTime) {
    return res.status(400).json({ error: 'Habit name, startTime, and endTime are required.' });
  }
  if (timeToMins(endTime) <= timeToMins(startTime)) {
    return res.status(400).json({ error: 'End time must be after start time.' });
  }

  const state = readState();
  const habit = state.habits.find((h) => h.id === id);
  if (!habit) {
    return res.status(404).json({ error: 'Habit not found.' });
  }

  const now = getNow();
  const todayStr = toDateStr(now);
  const status = getHabitStatusForDate(state, habit, todayStr, now);
  const timeChanged = startTime !== habit.startTime || endTime !== habit.endTime;
  const wasMissed = state.penalties.some(
    (penalty) =>
      penalty.key.startsWith('miss-habit-') && penalty.key.endsWith(`-${habit.id}`)
  );
  if ((status.state === 'NOT_COMPLETE' || wasMissed) && timeChanged) {
    return res.status(403).json({
      error: 'Habit times cannot be changed after it is marked Not Complete.',
    });
  }

  const trimmed = String(name).trim();
  habit.name = trimmed;
  habit.startTime = startTime;
  habit.endTime = endTime;
  if (requiresRevision !== undefined) {
    habit.requiresRevision = requiresRevision === true;
  }
  state.checkins.forEach((c) => {
    if (c.habitId === id) c.habitName = trimmed;
  });
  state.revisions.forEach((r) => {
    if (r.habitId === id) r.habitName = trimmed;
  });

  state.habits.sort((a, b) => timeToMins(a.startTime) - timeToMins(b.startTime));
  writeState(state);

  res.json({ habit, state });
});

// Delete habit
app.delete('/api/habits/:id', (req, res) => {
  const { id } = req.params;
  const state = readState();
  const habit = state.habits.find((h) => h.id === id);
  if (!habit) {
    return res.status(404).json({ error: 'Habit not found.' });
  }

  const habitRevisionIds = new Set(
    state.revisions.filter((revision) => revision.habitId === id).map((revision) => revision.id)
  );
  state.habits = state.habits.filter((h) => h.id !== id);
  state.checkins = state.checkins.filter((checkin) => checkin.habitId !== id);
  state.revisions = state.revisions.filter((revision) => revision.habitId !== id);
  state.penalties = state.penalties.filter((penalty) => {
    if (
      penalty.key.startsWith('miss-habit-') &&
      penalty.key.endsWith(`-${id}`)
    ) {
      return false;
    }
    return !(
      penalty.key.startsWith('miss-rev-') &&
      habitRevisionIds.has(penalty.key.slice('miss-rev-'.length))
    );
  });
  writeState(state);

  res.json({ deletedId: id, state });
});

// Strict 15-minute window check-in with serial-numbered detailsList + 1-4-7 Revision Generator
app.post('/api/checkins', (req, res) => {
  const { habitId, whatLearned, detailsList } = req.body || {};
  const cleanedDetails = Array.isArray(detailsList)
    ? detailsList.map((d) => String(d).trim()).filter(Boolean)
    : [];

  if (!habitId || !whatLearned?.trim() || cleanedDetails.length === 0) {
    return res.status(400).json({
      error: 'habitId, whatLearned, and at least one detail point are required.',
    });
  }

  const state = readState();
  const now = getNow();
  const todayStr = toDateStr(now);
  const habit = state.habits.find((h) => h.id === habitId);

  if (!habit) {
    return res.status(404).json({ error: 'Habit not found.' });
  }

  const status = getHabitStatusForDate(state, habit, todayStr, now);
  if (status.state !== 'ACTIVE_WINDOW') {
    auditPenaltiesAndSync(state);
    writeState(state);
    return res.status(403).json({
      error: 'Completion is available only during the 15 minutes after the habit ends.',
      state,
    });
  }

  const ciId = `ci-${Date.now()}`;
  const checkin = {
    id: ciId,
    habitId: habit.id,
    habitName: habit.name,
    dateStr: todayStr,
    completedAt: now.toISOString(),
    detailsList: cleanedDetails,
    whatLearned: whatLearned.trim(),
  };

  state.checkins.unshift(checkin);

  if (habit.requiresRevision === true) [1, 4, 7].forEach((interval) => {
    state.revisions.push({
      id: `rev-${ciId}-${interval}`,
      checkinId: ciId,
      habitId: habit.id,
      habitName: habit.name,
      topic: whatLearned.trim(),
      detailsList: cleanedDetails,
      intervalDays: interval,
      dueDateStr: addDaysToDateStr(todayStr, interval),
      status: 'pending',
      completedAt: null,
    });
  });

  writeState(state);
  res.status(201).json({ checkin, state });
});

// Complete 1-4-7 spaced-repetition revision task (ONLY today's scheduled revisions)
app.post('/api/revisions/:id/complete', (req, res) => {
  const { id } = req.params;
  const state = readState();
  const todayStr = toDateStr(getNow());
  const rev = state.revisions.find((r) => r.id === id);

  if (!rev) {
    return res.status(404).json({ error: 'Revision item not found.' });
  }
  if (rev.status === 'completed') {
    return res.json({ revision: rev, state });
  }
  if (rev.dueDateStr !== todayStr) {
    return res.status(403).json({
      error: 'Only today’s scheduled revisions can be marked complete.',
    });
  }

  rev.status = 'completed';
  rev.completedAt = getNow().toISOString();
  writeState(state);

  res.json({ revision: rev, state });
});

// Declare holiday (24h advance rule + 4/month penalty cap)
app.post('/api/holidays', (req, res) => {
  const { dateStr, reason } = req.body || {};
  if (!dateStr || !reason?.trim()) {
    return res.status(400).json({ error: 'Holiday date and reason are required.' });
  }

  const state = readState();
  const now = getNow();
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetStart = new Date(y, m - 1, d, 0, 0, 0);
  const hoursAhead = (targetStart.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursAhead < 24) {
    return res.status(400).json({
      error: 'Holidays must be scheduled at least 24 hours in advance.',
    });
  }

  if (state.holidays.some((h) => h.dateStr === dateStr)) {
    return res.status(409).json({ error: 'A holiday is already scheduled for that date.' });
  }

  const monthPrefix = dateStr.slice(0, 7);
  const usedInMonth = state.holidays.filter((h) => h.dateStr.startsWith(monthPrefix)).length;
  const exceededCap = usedInMonth >= 4;

  const holiday = {
    id: `hol-${Date.now()}`,
    dateStr,
    reason: reason.trim(),
    declaredAt: toDateStr(now),
    exceededCap,
  };

  state.holidays.push(holiday);

  if (exceededCap) {
    addPenaltyIfUnique(
      state,
      `hol-cap-${dateStr}`,
      `Exceeded monthly holiday quota on ${dateStr}`,
      dateStr
    );
  }

  writeState(state);
  res.status(201).json({ holiday, usedInMonth: usedInMonth + 1, state });
});

// Audit penalties on demand
app.post('/api/audit', (req, res) => {
  const state = readState();
  const changed = auditPenaltiesAndSync(state);
  if (changed) writeState(state);
  res.json({ changed, state });
});

// Reset to clean slate
app.post('/api/reset', (req, res) => {
  const fresh = createEmptyState();
  writeState(fresh);
  res.json(fresh);
});

app.listen(PORT, () => {
  console.log(`ChronoDiscipline v2 Backend running on http://localhost:${PORT}`);
});
