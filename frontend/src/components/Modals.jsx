import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconClose, IconPlus } from './Icons';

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
    <AnimatePresence>
      {habit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-white rounded-t-[2rem] sm:rounded-[2rem] p-5 sm:p-7 shadow-2xl space-y-5 border border-black/5 max-h-[92dvh] overflow-y-auto"
          >
            <div className="w-10 h-1 rounded-full bg-black/15 mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-appleInk">
                Check In: {habit.name}
              </h3>
              <button
                onClick={onClose}
                className="tactile-press w-9 h-9 rounded-full bg-black/[0.05] hover:bg-black/10 text-appleSub flex items-center justify-center"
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
                    className="tactile-press px-3 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100 text-appleAccent text-xs font-bold inline-flex items-center gap-1 shrink-0"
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
                          className="tactile-press w-8 h-8 rounded-full text-rose-500 hover:bg-rose-50 flex items-center justify-center shrink-0"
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function HabitModal({ open, habitToEdit, timeLocked = false, onClose, onSave }) {
  const [name, setName] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (habitToEdit) {
        setName(habitToEdit.name);
        setStartTime(habitToEdit.startTime);
        setEndTime(habitToEdit.endTime);
      } else {
        setName('');
        setStartTime('09:00');
        setEndTime('10:00');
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
        },
        habitToEdit?.id || null
      );
      if (ok) onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-[2rem] sm:rounded-[2rem] p-5 sm:p-7 shadow-2xl space-y-5 border border-black/5"
          >
            <div className="w-10 h-1 rounded-full bg-black/15 mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-extrabold text-xl text-appleInk">
                {habitToEdit ? 'Edit Habit' : 'Create Habit'}
              </h3>
              <button
                onClick={onClose}
                className="tactile-press w-9 h-9 rounded-full bg-black/[0.05] hover:bg-black/10 text-appleSub flex items-center justify-center"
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

              <div className="grid grid-cols-2 gap-3">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
