import React, { useState } from 'react';
import { CalendarPlus, Plus, Trash2 } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { ExperienceLevel, SkillCategory } from '../types';
import { formatSlotDateTime } from '../utils/skillswapEngine';
import { Modal } from './ui/Modal';

interface CreateOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function defaultFutureDatetimeLocal(hoursAhead: number): string {
  const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const CreateOfferModal: React.FC<CreateOfferModalProps> = ({ isOpen, onClose }) => {
  const { createOffer, pushToast } = useSkillSwap();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Engineering');
  const [level, setLevel] = useState<ExperienceLevel>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [description, setDescription] = useState('');
  const [outcomeText, setOutcomeText] = useState('');
  const [slotInput, setSlotInput] = useState<string>(() => defaultFutureDatetimeLocal(24));
  const [slots, setSlots] = useState<{ startISO: string; endISO: string }[]>(() => {
    const start = new Date(defaultFutureDatetimeLocal(24));
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    return [{ startISO: start.toISOString(), endISO: end.toISOString() }];
  });
  const [formError, setFormError] = useState('');

  const handleAddSlot = () => {
    setFormError('');
    if (!slotInput) {
      setFormError('Pick a date and start time for the slot.');
      return;
    }
    const start = new Date(slotInput);
    if (isNaN(start.getTime()) || start.getTime() <= Date.now()) {
      setFormError('Slot start time must be in the future.');
      return;
    }
    const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
    const duplicate = slots.some((s) => s.startISO === start.toISOString());
    if (duplicate) {
      setFormError('That exact slot is already added.');
      return;
    }
    setSlots((prev) => [...prev, { startISO: start.toISOString(), endISO: end.toISOString() }]);
  };

  const handleRemoveSlot = (idx: number) => {
    setSlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 5) {
      setFormError('Please enter a descriptive skill title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setFormError('Please describe what learners will gain (at least 15 characters).');
      return;
    }
    if (!Number.isInteger(creditCost) || creditCost < 1 || creditCost > 5) {
      setFormError('Credit cost must be a whole number between 1 and 5.');
      return;
    }
    if (slots.length === 0) {
      setFormError('Add at least one available time slot.');
      return;
    }
    if (slots.some((s) => isNaN(new Date(s.startISO).getTime()) || new Date(s.startISO).getTime() <= Date.now())) {
      setFormError('All time slots must be scheduled in the future. Remove any expired slots.');
      return;
    }

    const outcomes = outcomeText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const normalizedSlots = slots.map((s) => {
      const start = new Date(s.startISO);
      const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
      return { startISO: start.toISOString(), endISO: end.toISOString() };
    });

    const result = createOffer({
      title,
      category,
      level,
      durationMinutes,
      creditCost,
      description,
      outcomes,
      slots: normalizedSlots,
    });

    if (!result.ok) {
      setFormError(result.message);
      return;
    }

    pushToast({
      type: 'success',
      title: 'Skill offer published',
      message: result.message,
    });

    setTitle('');
    setDescription('');
    setOutcomeText('');
    setCreditCost(2);
    const nextDefaultLocal = defaultFutureDatetimeLocal(24);
    const nextStart = new Date(nextDefaultLocal);
    const nextEnd = new Date(nextStart.getTime() + 60 * 60 * 1000);
    setSlotInput(nextDefaultLocal);
    setSlots([{ startISO: nextStart.toISOString(), endISO: nextEnd.toISOString() }]);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Publish New Skill Offer"
      subtitle="List a 1:1 session in the Marketplace and earn credits when completed."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="offer-title"
            className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
          >
            Skill Title
          </label>
          <input
            id="offer-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Next.js App Router & Server Actions Workshop"
            className="w-full h-11 px-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9] focus:border-[#5146E5]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor="offer-category"
              className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
            >
              Category
            </label>
            <select
              id="offer-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="w-full h-10 px-3 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9]"
            >
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="Data & AI">Data & AI</option>
              <option value="Product & Career">Product & Career</option>
              <option value="Languages">Languages</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="offer-level"
              className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
            >
              Experience Level
            </label>
            <select
              id="offer-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
              className="w-full h-10 px-3 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9]"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="offer-duration"
              className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
            >
              Duration
            </label>
            <select
              id="offer-duration"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9] tabular-nums"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={90}>90 minutes</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="offer-credits"
              className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
            >
              Credit Cost (1–5)
            </label>
            <input
              id="offer-credits"
              type="number"
              min={1}
              max={5}
              step={1}
              value={creditCost}
              onChange={(e) => {
                const parsed = Math.round(Number(e.target.value));
                if (isNaN(parsed)) {
                  setCreditCost(1);
                } else {
                  setCreditCost(Math.max(1, Math.min(5, parsed)));
                }
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9] tabular-nums"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="offer-description"
            className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
          >
            Session Description
          </label>
          <textarea
            id="offer-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the format, prerequisites, and what learners will build or review with you."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9]"
          />
        </div>

        <div>
          <label
            htmlFor="offer-outcomes"
            className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
          >
            Key Outcomes (one per line, optional)
          </label>
          <textarea
            id="offer-outcomes"
            rows={2}
            value={outcomeText}
            onChange={(e) => setOutcomeText(e.target.value)}
            placeholder="Audit existing component structure&#10;Write strict TypeScript hooks"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9]"
          />
        </div>

        {/* Time Slot Builder */}
        <div className="space-y-2.5">
          <label
            htmlFor="slot-datetime"
            className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]"
          >
            Available Time Slots
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="slot-datetime"
              type="datetime-local"
              value={slotInput}
              onChange={(e) => setSlotInput(e.target.value)}
              className="flex-1 h-10 px-3 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9] tabular-nums"
            />
            <button
              type="button"
              onClick={handleAddSlot}
              className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] bg-[#F7F8FC] dark:bg-[#191D2D] hover:border-[#5146E5] text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] whitespace-nowrap"
            >
              <CalendarPlus className="w-4 h-4 text-[#5146E5] dark:text-[#A5B4FC]" />
              <span>Add Slot</span>
            </button>
          </div>

          {slots.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {slots.map((slot, idx) => (
                <div
                  key={`${slot.startISO}-${idx}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F7F8FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-xs"
                >
                  <span className="font-medium text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                    {formatSlotDateTime(
                      slot.startISO,
                      new Date(
                        new Date(slot.startISO).getTime() + durationMinutes * 60 * 1000
                      ).toISOString()
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(idx)}
                    aria-label="Remove slot"
                    className="p-1 text-[#737B8C] hover:text-[#E5484D]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {formError && (
          <p className="text-xs font-medium text-[#E5484D] bg-[#E5484D]/8 border border-[#E5484D]/25 rounded-lg px-3 py-2">
            {formError}
          </p>
        )}

        <div className="pt-3 border-t border-[#E8EAF0] dark:border-[#23283B] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium text-[#171923] dark:text-[#F1F5F9]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Offer</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
