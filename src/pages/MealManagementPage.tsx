import {
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  SquarePen,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  getMealPlanForDate,
  getWeekDates,
  toIsoDate,
  type DayMealPlan,
} from '../data/mealPlan';

type MealViewMode = 'weekly' | 'monthly';

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON_FIRST_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDayCardTitle(date: Date): string {
  const weekday = SHORT_WEEKDAYS[date.getDay()];
  const day = String(date.getDate()).padStart(2, '0');
  const month = SHORT_MONTHS[date.getMonth()];
  return `${weekday}, ${day} ${month}`;
}

function formatShortDayMonth(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = SHORT_MONTHS[date.getMonth()];
  return `${day} ${month}`;
}

interface MonthGridCell {
  date: Date;
  iso: string;
  inCurrentMonth: boolean;
}

function buildMonFirstMonthGrid(year: number, month: number): MonthGridCell[] {
  const firstDay = new Date(year, month, 1);
  // Convert Sun=0..Sat=6 to Mon=0..Sun=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: MonthGridCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    cells.push({
      date: cellDate,
      iso: toIsoDate(cellDate),
      inCurrentMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

export function MealManagementPage() {
  // Anchor on current week containing Fri, 18 Dec 2026
  const [anchorDate, setAnchorDate] = useState<Date>(
    () => new Date(2026, 11, 18)
  );
  const [viewMode, setViewMode] = useState<MealViewMode>('weekly');
  const [overrides, setOverrides] = useState<Record<string, DayMealPlan>>({});

  // Edit modal state
  const [editingDate, setEditingDate] = useState<Date | null>(null);
  const [draftLunch, setDraftLunch] = useState<string[]>([]);
  const [draftDinner, setDraftDinner] = useState<string[]>([]);
  const [lunchInput, setLunchInput] = useState('');
  const [dinnerInput, setDinnerInput] = useState('');

  // Import modal & status
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const weekDates = useMemo(() => getWeekDates(anchorDate), [anchorDate]);

  const monthCells = useMemo(
    () =>
      buildMonFirstMonthGrid(
        anchorDate.getFullYear(),
        anchorDate.getMonth()
      ),
    [anchorDate]
  );

  const rangeLabel = useMemo(() => {
    if (viewMode === 'weekly') {
      const start = weekDates[0];
      const end = weekDates[6];
      return `${formatShortDayMonth(start)} – ${formatShortDayMonth(end)}`;
    }
    return `${FULL_MONTHS[anchorDate.getMonth()]} ${anchorDate.getFullYear()}`;
  }, [viewMode, weekDates, anchorDate]);

  const handlePrevPeriod = () => {
    setAnchorDate((prev) => {
      if (viewMode === 'weekly') {
        const next = new Date(prev);
        next.setDate(prev.getDate() - 7);
        return next;
      }
      return new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
    });
  };

  const handleNextPeriod = () => {
    setAnchorDate((prev) => {
      if (viewMode === 'weekly') {
        const next = new Date(prev);
        next.setDate(prev.getDate() + 7);
        return next;
      }
      return new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
    });
  };

  const openEditModal = (date: Date) => {
    const plan = getMealPlanForDate(date, overrides);
    setEditingDate(date);
    setDraftLunch([...plan.lunch]);
    setDraftDinner([...plan.dinner]);
    setLunchInput('');
    setDinnerInput('');
  };

  const addDishItem = (meal: 'lunch' | 'dinner') => {
    const raw = (meal === 'lunch' ? lunchInput : dinnerInput).trim();
    if (!raw) return;
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (meal === 'lunch') {
      setDraftLunch((prev) => [...prev, ...parts]);
      setLunchInput('');
    } else {
      setDraftDinner((prev) => [...prev, ...parts]);
      setDinnerInput('');
    }
  };

  const removeDishItem = (meal: 'lunch' | 'dinner', idx: number) => {
    if (meal === 'lunch') {
      setDraftLunch((prev) => prev.filter((_, i) => i !== idx));
    } else {
      setDraftDinner((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleSaveDayPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDate) return;
    const iso = toIsoDate(editingDate);
    setOverrides((prev) => ({
      ...prev,
      [iso]: {
        lunch: draftLunch.length > 0 ? draftLunch : ['Regular Lunch'],
        dinner: draftDinner.length > 0 ? draftDinner : ['Regular Dinner'],
      },
    }));
    setEditingDate(null);
  };

  const handleDownloadSampleTemplate = () => {
    const rows = weekDates.map((d) => {
      const plan = getMealPlanForDate(d, overrides);
      return {
        Date: toIsoDate(d),
        Day: formatDayCardTitle(d),
        Lunch: plan.lunch.join(', '),
        Dinner: plan.dinner.join(', '),
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Meal Plan');
    XLSX.writeFile(wb, 'weekly-meal-plan-template.xlsx');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

      const nextOverrides: Record<string, DayMealPlan> = {};
      let importedCount = 0;

      for (const row of rows) {
        const rawDate = String(row.Date ?? row.date ?? '').trim();
        const rawLunch = String(row.Lunch ?? row.lunch ?? '').trim();
        const rawDinner = String(row.Dinner ?? row.dinner ?? '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) continue;
        const lunch = rawLunch
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const dinner = rawDinner
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (lunch.length > 0 || dinner.length > 0) {
          nextOverrides[rawDate] = {
            lunch: lunch.length > 0 ? lunch : ['Regular Lunch'],
            dinner: dinner.length > 0 ? dinner : ['Regular Dinner'],
          };
          importedCount++;
        }
      }

      if (importedCount > 0) {
        setOverrides((prev) => ({ ...prev, ...nextOverrides }));
        setImportFeedback(
          `Imported meal plan for ${importedCount} day${importedCount > 1 ? 's' : ''}.`
        );
      } else {
        setImportFeedback(
          'No valid rows found. Ensure Date (YYYY-MM-DD), Lunch, and Dinner columns exist.'
        );
      }
    } catch {
      setImportFeedback('Could not read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex w-full flex-col gap-[1rem]">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
        <div className="flex flex-col gap-[2px]">
          <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
            Meal Management
          </h1>
          <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
            Plan, update and manage daily meals for the elders.
          </p>
        </div>

        <span className="text-[0.875rem] font-medium leading-[1.25rem] text-[#5b5b5b]">
          Fri, 18 Dec 2026
        </span>
      </div>

      {/* Main White Container */}
      <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem]">
        {/* Toolbar Header */}
        <div className="mb-[1rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
          <h2 className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] tracking-[-0.01em] text-[#181818]">
            {viewMode === 'weekly' ? 'Weekly Meal Plan' : 'Monthly Meal Plan'}
          </h2>

          <div className="flex flex-wrap items-center gap-[0.625rem]">
            {/* Import Button */}
            <button
              type="button"
              onClick={() => {
                setImportFeedback(null);
                setImportModalOpen(true);
              }}
              className="inline-flex h-[34px] cursor-pointer items-center gap-[0.375rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] text-[0.75rem] font-medium leading-[1rem] text-[#181818] transition-colors hover:border-[#b23801]/40 hover:bg-[#fff9f2]"
            >
              <Download
                className="size-[14px] text-[#5b5b5b]"
                aria-hidden="true"
              />
              <span>Import</span>
            </button>

            {/* Weekly / Monthly Segmented Toggle */}
            <div
              role="group"
              aria-label="Meal plan view mode"
              className="inline-flex items-center rounded-[8px] border border-[#e8e8e8] bg-white p-[3px]"
            >
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`cursor-pointer rounded-[6px] px-[0.75rem] py-[0.375rem] text-[0.75rem] leading-[1rem] transition-colors ${
                  viewMode === 'weekly'
                    ? 'bg-[#b23801] font-semibold text-white'
                    : 'font-medium text-[#5b5b5b] hover:text-[#181818]'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setViewMode('monthly')}
                className={`cursor-pointer rounded-[6px] px-[0.75rem] py-[0.375rem] text-[0.75rem] leading-[1rem] transition-colors ${
                  viewMode === 'monthly'
                    ? 'bg-[#b23801] font-semibold text-white'
                    : 'font-medium text-[#5b5b5b] hover:text-[#181818]'
                }`}
              >
                Monthly
              </button>
            </div>

            {/* Period Navigation */}
            <div className="inline-flex items-center gap-[0.375rem]">
              <button
                type="button"
                onClick={handlePrevPeriod}
                aria-label={
                  viewMode === 'weekly' ? 'Previous week' : 'Previous month'
                }
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2]"
              >
                <ChevronLeft className="size-[15px]" />
              </button>
              <span className="min-w-[116px] text-center text-[0.75rem] font-semibold leading-[1rem] text-[#181818]">
                {rangeLabel}
              </span>
              <button
                type="button"
                onClick={handleNextPeriod}
                aria-label={viewMode === 'weekly' ? 'Next week' : 'Next month'}
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2]"
              >
                <ChevronRight className="size-[15px]" />
              </button>
            </div>
          </div>
        </div>

        {/* Weekly Meal Plan Cards (3 columns matching reference) */}
        {viewMode === 'weekly' ? (
          <div className="grid grid-cols-1 gap-[0.75rem] md:grid-cols-2 xl:grid-cols-3">
            {weekDates.map((date) => {
              const iso = toIsoDate(date);
              const plan = getMealPlanForDate(date, overrides);

              return (
                <article
                  key={iso}
                  className="flex flex-col rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem]"
                >
                  {/* Day Header + Edit Button */}
                  <div className="flex items-center justify-between gap-[0.5rem]">
                    <h3 className="text-[0.875rem] font-semibold leading-[1.25rem] text-[#181818]">
                      {formatDayCardTitle(date)}
                    </h3>
                    <button
                      type="button"
                      onClick={() => openEditModal(date)}
                      aria-label={`Edit meals for ${formatDayCardTitle(date)}`}
                      className="flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#e8e8e8] bg-white text-[#5b5b5b] transition-colors hover:border-[#b23801]/40 hover:bg-[#fff9f2] hover:text-[#b23801]"
                    >
                      <SquarePen className="size-[14px]" />
                    </button>
                  </div>

                  {/* Lunch Row */}
                  <div className="mt-[0.75rem] flex items-start gap-[0.75rem]">
                    <span className="inline-flex w-[60px] shrink-0 items-center justify-center rounded-[999px] bg-[#fff4ea] px-[0.5rem] py-[0.25rem] text-[0.75rem] font-semibold leading-[1rem] text-[#5b5b5b]">
                      Lunch
                    </span>
                    <div className="flex flex-1 flex-wrap gap-[0.375rem]">
                      {plan.lunch.map((item, idx) => (
                        <span
                          key={`${iso}-lunch-${idx}`}
                          className="inline-flex items-center rounded-[999px] border border-[#d97736] bg-white px-[0.625rem] py-[3px] text-[0.75rem] font-medium leading-[1rem] text-[#b23801]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-[0.625rem] border-t border-[#f0f0f0]" />

                  {/* Dinner Row */}
                  <div className="flex items-start gap-[0.75rem]">
                    <span className="inline-flex w-[60px] shrink-0 items-center justify-center rounded-[999px] bg-[#fff4ea] px-[0.5rem] py-[0.25rem] text-[0.75rem] font-semibold leading-[1rem] text-[#5b5b5b]">
                      Dinner
                    </span>
                    <div className="flex flex-1 flex-wrap gap-[0.375rem]">
                      {plan.dinner.map((item, idx) => (
                        <span
                          key={`${iso}-dinner-${idx}`}
                          className="inline-flex items-center rounded-[999px] border border-[#d97736] bg-white px-[0.625rem] py-[3px] text-[0.75rem] font-medium leading-[1rem] text-[#b23801]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Monthly Meal Plan Grid */
          <div className="w-full overflow-x-auto">
            <div className="min-w-[700px] overflow-hidden rounded-[8px] border border-[#e8e8e8]">
              <div className="grid grid-cols-7 border-b border-[#e8e8e8] bg-[#f3f2f0]">
                {MON_FIRST_WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-[0.625rem] text-center text-[0.75rem] font-semibold leading-[1rem] text-[#181818]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {monthCells.map((cell, idx) => {
                  const plan = getMealPlanForDate(cell.date, overrides);
                  const isLastRow = idx >= monthCells.length - 7;
                  const isLastCol = idx % 7 === 6;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => openEditModal(cell.date)}
                      className={`flex min-h-[104px] cursor-pointer flex-col justify-between bg-white p-[0.5rem] text-left transition-colors hover:bg-[#fffbfa] ${
                        !isLastCol ? 'border-r border-[#e8e8e8]' : ''
                      } ${!isLastRow ? 'border-b border-[#e8e8e8]' : ''}`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`text-[0.75rem] leading-[1rem] tabular-nums ${
                            cell.inCurrentMonth
                              ? 'font-semibold text-[#181818]'
                              : 'font-normal text-[#9b9b9b]'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        {overrides[cell.iso] ? (
                          <span className="rounded-[999px] bg-[#fde7d9] px-[0.375rem] py-[2px] text-[0.625rem] font-semibold text-[#b23801]">
                            Edited
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-[0.375rem] flex w-full flex-col gap-[0.25rem]">
                        <div className="truncate rounded-[999px] border border-[#d97736]/60 bg-[#fff9f2] px-[0.375rem] py-[2px] text-[0.625rem] font-medium text-[#b23801]">
                          L: {plan.lunch[0]}
                        </div>
                        <div className="truncate rounded-[999px] border border-[#e8e8e8] bg-[#f9f8f6] px-[0.375rem] py-[2px] text-[0.625rem] font-medium text-[#5b5b5b]">
                          D: {plan.dinner[0]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Edit Day Meal Plan Modal */}
      {editingDate ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-meal-plan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-[1rem]"
        >
          <div className="w-full max-w-[500px] rounded-[8px] border border-[#e8e8e8] bg-white p-[1.25rem] shadow-xl">
            <div className="mb-[1rem] flex items-center justify-between">
              <h2
                id="edit-meal-plan-title"
                className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] text-[#181818]"
              >
                Edit Meal Plan — {formatDayCardTitle(editingDate)}
              </h2>
              <button
                type="button"
                onClick={() => setEditingDate(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-[6px] p-[0.25rem] text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]"
              >
                <X className="size-[18px]" />
              </button>
            </div>

            <form
              onSubmit={handleSaveDayPlan}
              className="flex flex-col gap-[1rem]"
            >
              {/* Lunch Editor */}
              <div className="flex flex-col gap-[0.5rem]">
                <label className="text-[0.75rem] font-semibold text-[#5b5b5b]">
                  Lunch Dishes
                </label>
                <div className="flex flex-wrap gap-[0.375rem] rounded-[8px] border border-[#e8e8e8] bg-[#fffbfa] p-[0.625rem]">
                  {draftLunch.map((item, idx) => (
                    <span
                      key={`draft-lunch-${idx}`}
                      className="inline-flex items-center gap-[0.25rem] rounded-[999px] border border-[#d97736] bg-white px-[0.625rem] py-[3px] text-[0.75rem] font-medium text-[#b23801]"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => removeDishItem('lunch', idx)}
                        aria-label={`Remove ${item}`}
                        className="cursor-pointer text-[#b23801]/70 hover:text-[#b23801]"
                      >
                        <X className="size-[12px]" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-[0.5rem]">
                  <input
                    type="text"
                    value={lunchInput}
                    onChange={(e) => setLunchInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDishItem('lunch');
                      }
                    }}
                    placeholder="Add lunch item (comma-separated)..."
                    className="h-[36px] flex-1 rounded-[8px] border border-[#e8e8e8] px-[0.75rem] text-[0.75rem] text-[#181818] focus:border-[#b23801] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addDishItem('lunch')}
                    className="inline-flex h-[36px] cursor-pointer items-center gap-[0.25rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] text-[0.75rem] font-semibold text-[#b23801] hover:bg-[#fff9f2]"
                  >
                    <Plus className="size-[14px]" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Dinner Editor */}
              <div className="flex flex-col gap-[0.5rem]">
                <label className="text-[0.75rem] font-semibold text-[#5b5b5b]">
                  Dinner Dishes
                </label>
                <div className="flex flex-wrap gap-[0.375rem] rounded-[8px] border border-[#e8e8e8] bg-[#fffbfa] p-[0.625rem]">
                  {draftDinner.map((item, idx) => (
                    <span
                      key={`draft-dinner-${idx}`}
                      className="inline-flex items-center gap-[0.25rem] rounded-[999px] border border-[#d97736] bg-white px-[0.625rem] py-[3px] text-[0.75rem] font-medium text-[#b23801]"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => removeDishItem('dinner', idx)}
                        aria-label={`Remove ${item}`}
                        className="cursor-pointer text-[#b23801]/70 hover:text-[#b23801]"
                      >
                        <X className="size-[12px]" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-[0.5rem]">
                  <input
                    type="text"
                    value={dinnerInput}
                    onChange={(e) => setDinnerInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDishItem('dinner');
                      }
                    }}
                    placeholder="Add dinner item (comma-separated)..."
                    className="h-[36px] flex-1 rounded-[8px] border border-[#e8e8e8] px-[0.75rem] text-[0.75rem] text-[#181818] focus:border-[#b23801] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addDishItem('dinner')}
                    className="inline-flex h-[36px] cursor-pointer items-center gap-[0.25rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] text-[0.75rem] font-semibold text-[#b23801] hover:bg-[#fff9f2]"
                  >
                    <Plus className="size-[14px]" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div className="mt-[0.25rem] flex items-center justify-end gap-[0.5rem]">
                <button
                  type="button"
                  onClick={() => setEditingDate(null)}
                  className="cursor-pointer rounded-[8px] border border-[#e8e8e8] bg-white px-[0.875rem] py-[0.5rem] text-[0.75rem] font-semibold text-[#5b5b5b] hover:bg-[#fff9f2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-[8px] bg-[#b23801] px-[1rem] py-[0.5rem] text-[0.75rem] font-semibold text-white hover:bg-[#962e00]"
                >
                  Save Meal Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Import Meal Plan Modal */}
      {importModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-meal-plan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-[1rem]"
        >
          <div className="w-full max-w-[440px] rounded-[8px] border border-[#e8e8e8] bg-white p-[1.25rem] shadow-xl">
            <div className="mb-[1rem] flex items-center justify-between">
              <h2
                id="import-meal-plan-title"
                className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] text-[#181818]"
              >
                Import Meal Plan
              </h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-[6px] p-[0.25rem] text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]"
              >
                <X className="size-[18px]" />
              </button>
            </div>

            <p className="mb-[0.75rem] text-[0.75rem] leading-[1.125rem] text-[#6d6d6d]">
              Upload an Excel (`.xlsx`, `.xls`) or CSV file with{' '}
              <span className="font-semibold text-[#181818]">Date</span>{' '}
              (`YYYY-MM-DD`),{' '}
              <span className="font-semibold text-[#181818]">Lunch</span>, and{' '}
              <span className="font-semibold text-[#181818]">Dinner</span>{' '}
              columns.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImportFile}
              className="hidden"
            />

            <div className="flex flex-col gap-[0.625rem]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex cursor-pointer items-center justify-center gap-[0.5rem] rounded-[8px] border border-dashed border-[#b23801]/50 bg-[#fff9f2] px-[1rem] py-[1.25rem] text-[0.75rem] font-semibold text-[#b23801] transition-colors hover:bg-[#fff4ea]"
              >
                <Upload className="size-[16px]" />
                <span>Choose Excel / CSV File</span>
              </button>

              {importFeedback ? (
                <p className="rounded-[6px] bg-[#f4f3f1] px-[0.75rem] py-[0.5rem] text-[0.75rem] font-medium text-[#181818]">
                  {importFeedback}
                </p>
              ) : null}

              <div className="mt-[0.25rem] flex items-center justify-between gap-[0.5rem]">
                <button
                  type="button"
                  onClick={handleDownloadSampleTemplate}
                  className="inline-flex cursor-pointer items-center gap-[0.375rem] text-[0.75rem] font-semibold text-[#b23801] hover:underline"
                >
                  <Download className="size-[14px]" />
                  <span>Download Sample Template</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImportModalOpen(false)}
                  className="cursor-pointer rounded-[8px] border border-[#e8e8e8] bg-white px-[0.875rem] py-[0.5rem] text-[0.75rem] font-semibold text-[#5b5b5b] hover:bg-[#fff9f2]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
