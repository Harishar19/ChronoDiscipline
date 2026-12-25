import { useState, useEffect } from 'react';
import { IconClose, IconPlus } from './Icons';
import { Sheet } from './Ui';
import { Sticker } from './Sticker';

export function CheckinModal({ habit, onClose, onSubmit }) {
  const [whatLearned, setWhatLearned] = useState('');
  const [detailsList, setDetailsList] = useState(['']);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (habit) {
      setWhatLearned('');
      setDetailsList(['']);
      setSubmitting(false);
    }
  }, [habit]);

  const handleAddRow = () => {
    setDetailsList((prev) => [...prev, '']);
  };

  const handleChangeRow = (idx, value) => {
    setDetailsList((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handleRemoveRow = (idx) => {
    setDetailsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = detailsList.map((d) => d.trim()).filter(Boolean);
    if (!habit || !whatLearned.trim() || cleaned.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        habitId: habit.id,
        whatLearned: whatLearned.trim(),
        detailsList: cleaned,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet
      open={Boolean(habit)}
      onClose={onClose}
      ariaLabel={`Check in: ${habit?.name || 'habit'}`}
      className="space-y-5"
    >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-appleInk">
                Check in: <em className="font-medium not-italic text-appleAccent">{habit?.name}</em>
              </h3>
              <Sticker name="checkin-success" className="h-8 w-10 shrink-0" />
              <button
                onClick={onClose}
                className="tactile-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-appleSub hover:bg-black/10"
                aria-label="Close modal"
              >
                <IconClose />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Short Concept Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-appleInk">
                  What key concept did you learn?
                </label>
                <input
                  type="text"
                  required
                  value={whatLearned}
                  onChange={(e) => setWhatLearned(e.target.value)}
                  placeholder="Short concept name..."
                  className="w-full h-11 px-4 rounded-2xl bg-appleBg border border-black/[0.08] text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Serial-Numbered Accomplished Details */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-appleInk">
                    What did you accomplish in this session?
                  </label>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="tactile-press inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-sky-50 px-3 text-xs font-bold text-appleAccent hover:bg-sky-100"
                  >
                    <IconPlus className="w-3.5 h-3.5" />
                    <span>Add Details</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {detailsList.map((val, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-6 text-xs font-extrabold text-appleSub text-right tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        required
                        value={val}
                        onChange={(e) => handleChangeRow(idx, e.target.value)}
                        placeholder="Question or subtopic covered..."
                        className="flex-1 h-11 px-3.5 rounded-xl bg-appleBg border border-black/[0.08] text-sm text-appleInk focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      {idx > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(idx)}
                          className="tactile-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-rose-500 hover:bg-rose-50"
                          title="Remove detail"
                          aria-label="Remove detail row"
                        >
                          <IconClose className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="w-8 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-appleBg text-appleSub font-semibold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tactile-press min-h-[44px] px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm shadow-[0_8px_20px_-6px_rgba(5,150,105,0.45)]"
                >
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
    </Sheet>
  );
}

export function HabitModal({ open, habitToEdit, timeLocked = false, onClose, onSave }) {
  const [name, setName] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [requiresRevision, setRequiresRevision] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (habitToEdit) {
        setName(habitToEdit.name);
        setStartTime(habitToEdit.startTime);
        setEndTime(habitToEdit.endTime);
        setRequiresRevision(habitToEdit.requiresRevision === true);
      } else {
        setName('');
        setStartTime('09:00');
        setEndTime('10:00');
        setRequiresRevision(false);
      }
      setSubmitting(false);
    }
  }, [open, habitToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onSave(
        {
          name: name.trim(),
          startTime,
          endTime,
          requiresRevision,
        },
        habitToEdit?.id || null
      );
      if (ok) onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      ariaLabel={habitToEdit ? 'Edit habit' : 'Create habit'}
      className="space-y-5"
    >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-extrabold text-xl text-appleInk">
                {habitToEdit ? 'Edit Habit' : 'Create Habit'}
              </h3>
              <Sticker name="habit-form" className="h-8 w-10 shrink-0" />
              <button
                onClick={onClose}
                className="tactile-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-appleSub hover:bg-black/10"
                aria-label="Close modal"
              >
                <IconClose />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-appleSub">
                  Habit Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., DSA, OS"
                  className="w-full h-11 px-4 rounded-2xl bg-appleBg border border-black/[0.08] text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-appleAccent"
                />
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-appleSub">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    disabled={timeLocked}
                    className="w-full h-11 px-3.5 rounded-2xl bg-appleBg border border-black/[0.08] text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-appleAccent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-appleSub">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    disabled={timeLocked}
                    className="w-full h-11 px-3.5 rounded-2xl bg-appleBg border border-black/[0.08] text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-appleAccent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-black/[0.08] bg-appleBg p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiresRevision}
                  onChange={(e) => setRequiresRevision(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-appleInk">
                    Enable spaced revisions
                  </span>
                  <span className="block mt-0.5 text-xs leading-relaxed text-appleSub">
                    Review on Day +1, +4 &amp; +7 after check-in.
                  </span>
                </span>
              </label>

              {timeLocked && (
                <p className="text-xs font-medium text-rose-700">
                  Times are locked because this habit has been marked Not Complete.
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-appleBg text-appleSub font-semibold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-appleInk hover:bg-black disabled:opacity-60 text-white font-bold text-sm"
                >
                  {submitting
                    ? 'Saving...'
                    : habitToEdit
                    ? 'Update Habit'
                    : 'Save Habit'}
                </button>
              </div>
            </form>
    </Sheet>
  );
}
