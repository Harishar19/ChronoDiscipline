import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEmptyState, auditPenaltiesAndSync, toDateStr, getNow } from './engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db_v2.json');

export function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createEmptyState();
    writeState(initial);
  }
}

export function readState() {
  ensureStore();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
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
    const changed = auditPenaltiesAndSync(state);
    if (changed) writeState(state);
    return state;
  } catch {
    const fresh = createEmptyState();
    writeState(fresh);
    return fresh;
  }
}

export function writeState(state) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
}
