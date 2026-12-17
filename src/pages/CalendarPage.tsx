import { ArrowRight, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  EVENT_TYPE_PRESETS,
  INITIAL_CALENDAR_EVENTS,
  formatDateIso,
  getBadgeVariantClasses,
  type CalendarEventItem,
  type CalendarEventVariant,
} from '../data/calendarEvents';

type CalendarViewMode = 'month' | 'week';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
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
const SHORT_MONTH_NAMES = [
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

interface CalendarCell {
  date: Date;
  dateIso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay(); // 0 (Sun) .. 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    cells.push({
      date: cellDate,
      dateIso: formatDateIso(
        cellDate.getFullYear(),
        cellDate.getMonth(),
        cellDate.getDate()
      ),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

function buildWeekCells(anchorDate: Date): CalendarCell[] {
  const startOfWeek = new Date(anchorDate);
  startOfWeek.setDate(anchorDate.getDate() - anchorDate.getDay());

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 7; i++) {
    const cellDate = new Date(startOfWeek);
    cellDate.setDate(startOfWeek.getDate() + i);
    cells.push({
      date: cellDate,
      dateIso: formatDateIso(
        cellDate.getFullYear(),
        cellDate.getMonth(),
        cellDate.getDate()
      ),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === anchorDate.getMonth(),
    });
  }
  return cells;
}

export function CalendarPage() {
  // Default view: December 2026
  const [cursorDate, setCursorDate] = useState<Date>(
    () => new Date(2026, 11, 17)
  );
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [events, setEvents] = useState<CalendarEventItem[]>(
    INITIAL_CALENDAR_EVENTS
  );
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  // Add Event modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [draftDate, setDraftDate] = useState('2026-12-20');
  const [draftLabel, setDraftLabel] = useState('Special Meal');
  const [draftVariant, setDraftVariant] =
    useState<CalendarEventVariant>('amber');
  const [draftDescription, setDraftDescription] = useState(
    'Special meal sponsored by a well-wisher'
  );

  const viewedYear = cursorDate.getFullYear();
  const viewedMonth = cursorDate.getMonth();

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem>();
    for (const evt of events) {
      map.set(evt.dateIso, evt);
    }
    return map;
  }, [events]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewedYear, viewedMonth),
    [viewedYear, viewedMonth]
  );

  const weekCells = useMemo(() => buildWeekCells(cursorDate), [cursorDate]);

  const headerTitle = useMemo(() => {
    if (viewMode === 'month') {
      return `${MONTH_NAMES[viewedMonth]} ${viewedYear}`;
    }
    const first = weekCells[0].date;
    const last = weekCells[6].date;
    if (first.getMonth() === last.getMonth()) {
      return `${MONTH_NAMES[first.getMonth()]} ${first.getDate()}–${last.getDate()}, ${first.getFullYear()}`;
    }
    return `${SHORT_MONTH_NAMES[first.getMonth()]} ${first.getDate()} – ${SHORT_MONTH_NAMES[last.getMonth()]} ${last.getDate()}, ${last.getFullYear()}`;
  }, [viewMode, viewedMonth, viewedYear, weekCells]);

  const handlePrev = () => {
    setCursorDate((prev) => {
      if (viewMode === 'month') {
        return new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
      }
      const next = new Date(prev);
      next.setDate(prev.getDate() - 7);
      return next;
    });
  };

  const handleNext = () => {
    setCursorDate((prev) => {
      if (viewMode === 'month') {
        return new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      }
      const next = new Date(prev);
      next.setDate(prev.getDate() + 7);
      return next;
    });
  };

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.dateIso.localeCompare(b.dateIso)),
    [events]
  );

  const upcomingEvents = useMemo(() => {
    if (showAllUpcoming) {
      return sortedEvents;
    }
    const viewedPrefix = `${viewedYear}-${String(viewedMonth + 1).padStart(2, '0')}`;
    const inViewedMonth = sortedEvents.filter((e) =>
      e.dateIso.startsWith(viewedPrefix)
    );
    if (inViewedMonth.length > 0) {
      return inViewedMonth.slice(0, 6);
    }
    return sortedEvents.slice(0, 6);
  }, [sortedEvents, showAllUpcoming, viewedYear, viewedMonth]);

  const openModalForDate = (dateIso: string) => {
    const existing = eventsByDate.get(dateIso);
    setDraftDate(dateIso);
    if (existing) {
      setDraftLabel(existing.badgeLabel);
      setDraftVariant(existing.variant);
      setDraftDescription(existing.description);
    } else {
      setDraftLabel('Special Meal');
      setDraftVariant('amber');
      setDraftDescription('Special meal sponsored by a well-wisher');
    }
    setModalOpen(true);
  };

  const handlePresetChange = (presetLabel: string) => {
    const preset = EVENT_TYPE_PRESETS.find((p) => p.label === presetLabel);
    setDraftLabel(presetLabel);
    if (preset) {
      setDraftVariant(preset.variant);
      setDraftDescription(preset.defaultDescription);
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDate || !draftLabel.trim()) return;

    setEvents((prev) => {
      const withoutSameDate = prev.filter((item) => item.dateIso !== draftDate);
      return [
        ...withoutSameDate,
        {
          id: `evt-${draftDate}`,
          dateIso: draftDate,
          badgeLabel: draftLabel.trim(),
          description:
            draftDescription.trim() || 'Special meal and trust event',
          variant: draftVariant,
        },
      ];
    });

    const [y, m, d] = draftDate.split('-').map(Number);
    if (y && m && d) {
      setCursorDate(new Date(y, m - 1, d));
    }
    setModalOpen(false);
  };

  const handleRemoveEvent = (dateIso: string) => {
    setEvents((prev) => prev.filter((item) => item.dateIso !== dateIso));
    setModalOpen(false);
  };

  return (
    <div className="flex w-full flex-col gap-[1.25rem]">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
        <div className="flex flex-col gap-[0.25rem]">
          <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
            Calendar
          </h1>
          <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
            Manage meals, special meals and events.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openModalForDate(
              formatDateIso(viewedYear, viewedMonth, cursorDate.getDate())
            )
          }
          className="inline-flex h-[38px] cursor-pointer items-center gap-[0.5rem] rounded-[8px] border border-[#b23801] bg-white px-[1rem] text-[0.75rem] font-semibold leading-[1.125rem] text-[#b23801] transition-colors hover:bg-[#fff9f2]"
        >
          <Plus className="size-[16px]" />
          <span>Add Event</span>
        </button>
      </div>

      {/* Main Grid: Calendar (Left) + Upcoming Events & Activities (Right) */}
      <div className="grid grid-cols-1 items-start gap-[1rem] xl:grid-cols-12">
        {/* Calendar Card */}
        <section className="rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] xl:col-span-8">
          {/* Calendar Toolbar */}
          <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
            <div className="flex items-center gap-[0.625rem]">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={
                  viewMode === 'month' ? 'Previous month' : 'Previous week'
                }
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2]"
              >
                <ChevronLeft className="size-[16px]" />
              </button>
              <h2 className="font-heading-display min-w-[155px] text-center text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                {headerTitle}
              </h2>
              <button
                type="button"
                onClick={handleNext}
                aria-label={viewMode === 'month' ? 'Next month' : 'Next week'}
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2]"
              >
                <ChevronRight className="size-[16px]" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Calendar view mode"
              className="inline-flex items-center rounded-[8px] border border-[#e8e8e8] bg-white p-[3px]"
            >
              <button
                type="button"
                onClick={() => setViewMode('month')}
                className={`cursor-pointer rounded-[6px] px-[0.875rem] py-[0.375rem] text-[0.75rem] leading-[1rem] transition-colors ${
                  viewMode === 'month'
                    ? 'bg-[#b23801] font-semibold text-white'
                    : 'font-medium text-[#5b5b5b] hover:text-[#181818]'
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`cursor-pointer rounded-[6px] px-[0.875rem] py-[0.375rem] text-[0.75rem] leading-[1rem] transition-colors ${
                  viewMode === 'week'
                    ? 'bg-[#b23801] font-semibold text-white'
                    : 'font-medium text-[#5b5b5b] hover:text-[#181818]'
                }`}
              >
                Week
              </button>
            </div>
          </div>

          {/* Month or Week Grid */}
          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px] overflow-hidden rounded-[8px] border border-[#e8e8e8]">
              {/* Day-of-week Header */}
              <div className="grid grid-cols-7 border-b border-[#e8e8e8] bg-[#f3f2f0]">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-[0.625rem] text-center text-[0.75rem] font-semibold leading-[1rem] text-[#181818]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {viewMode === 'month' ? (
                <div className="grid grid-cols-7">
                  {monthCells.map((cell, idx) => {
                    const event = eventsByDate.get(cell.dateIso);
                    const isLastRow = idx >= monthCells.length - 7;
                    const isLastCol = idx % 7 === 6;
                    const isHighlightDay =
                      cell.dateIso === '2026-12-25' || Boolean(event && cell.dateIso === '2026-12-25');

                    return (
                      <button
                        key={cell.dateIso}
                        type="button"
                        onClick={() => openModalForDate(cell.dateIso)}
                        className={`flex min-h-[100px] cursor-pointer flex-col justify-between bg-white p-[0.625rem] text-left transition-colors hover:bg-[#fffbfa] ${
                          !isLastCol ? 'border-r border-[#e8e8e8]' : ''
                        } ${!isLastRow ? 'border-b border-[#e8e8e8]' : ''}`}
                      >
                        <span
                          className={`text-[0.75rem] leading-[1rem] tabular-nums ${
                            isHighlightDay
                              ? 'font-bold text-[#b23801]'
                              : cell.inCurrentMonth
                                ? 'font-medium text-[#181818]'
                                : 'font-normal text-[#9b9b9b]'
                          }`}
                        >
                          {cell.dayNumber}
                        </span>

                        <div className="mt-[0.5rem] flex w-full justify-center">
                          {event ? (
                            <span
                              title={event.description}
                              className={`inline-flex max-w-full items-center justify-center truncate rounded-[999px] px-[0.5rem] py-[3px] text-[0.625rem] font-semibold leading-[0.875rem] ${getBadgeVariantClasses(
                                event.variant
                              )}`}
                            >
                              {event.badgeLabel}
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center rounded-[999px] bg-[#f4f3f1] px-[0.625rem] py-[3px] text-[0.625rem] font-medium leading-[0.875rem] text-[#3b332f]">
                              2 Meals
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-7">
                  {weekCells.map((cell, idx) => {
                    const event = eventsByDate.get(cell.dateIso);
                    const isLastCol = idx === 6;

                    return (
                      <button
                        key={cell.dateIso}
                        type="button"
                        onClick={() => openModalForDate(cell.dateIso)}
                        className={`flex min-h-[180px] cursor-pointer flex-col justify-between bg-white p-[0.75rem] text-left transition-colors hover:bg-[#fffbfa] ${
                          !isLastCol ? 'border-r border-[#e8e8e8]' : ''
                        }`}
                      >
                        <div className="flex flex-col gap-[0.375rem]">
                          <span
                            className={`text-[0.875rem] font-semibold leading-[1.25rem] tabular-nums ${
                              cell.inCurrentMonth
                                ? 'text-[#181818]'
                                : 'text-[#9b9b9b]'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>
                          {event ? (
                            <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
                              {event.description}
                            </p>
                          ) : (
                            <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
                              Regular daily lunch &amp; dinner service
                            </p>
                          )}
                        </div>

                        <div className="mt-[0.75rem] flex w-full justify-center">
                          {event ? (
                            <span
                              className={`inline-flex max-w-full items-center justify-center truncate rounded-[999px] px-[0.5rem] py-[3px] text-[0.625rem] font-semibold leading-[0.875rem] ${getBadgeVariantClasses(
                                event.variant
                              )}`}
                            >
                              {event.badgeLabel}
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center rounded-[999px] bg-[#f4f3f1] px-[0.625rem] py-[3px] text-[0.625rem] font-medium leading-[0.875rem] text-[#3b332f]">
                              2 Meals
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Panel: Upcoming Events & Activities */}
        <aside className="rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] xl:col-span-4">
          <div className="mb-[0.75rem] flex items-center justify-between gap-[0.625rem]">
            <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
              Upcoming Events &amp; Activities
            </h2>
            <button
              type="button"
              onClick={() => setShowAllUpcoming((prev) => !prev)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-[0.25rem] text-[0.75rem] font-semibold text-[#b23801] transition-colors hover:underline"
            >
              <span>{showAllUpcoming ? 'Show month' : 'View all'}</span>
              <ArrowRight className="size-[14px]" />
            </button>
          </div>

          <div className="flex flex-col gap-[0.5rem]">
            {upcomingEvents.map((evt) => {
              const [y, m, d] = evt.dateIso.split('-').map(Number);
              const dayStr = String(d).padStart(2, '0');
              const monthStr = SHORT_MONTH_NAMES[(m ?? 1) - 1] ?? '';

              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => {
                    if (y && m && d) {
                      setCursorDate(new Date(y, m - 1, d));
                    }
                  }}
                  className="flex w-full cursor-pointer items-center gap-[0.625rem] rounded-[8px] border border-[#e8e8e8] bg-white p-[0.625rem] text-left transition-colors hover:bg-[#fffbfa]"
                >
                  <div className="flex size-[44px] shrink-0 flex-col items-center justify-center rounded-[8px] bg-[#f4f3f1]">
                    <span className="text-[0.875rem] font-bold leading-[1rem] tabular-nums text-[#181818]">
                      {dayStr}
                    </span>
                    <span className="text-[0.625rem] font-medium leading-[0.75rem] text-[#6d6d6d]">
                      {monthStr}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-[0.25rem]">
                    <span
                      className={`inline-flex w-fit items-center rounded-[999px] px-[0.5rem] py-[2px] text-[0.625rem] font-semibold leading-[0.875rem] ${getBadgeVariantClasses(
                        evt.variant
                      )}`}
                    >
                      {evt.badgeLabel}
                    </span>
                    <p className="truncate text-[0.75rem] font-normal leading-[1.125rem] text-[#5b5b5b]">
                      {evt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Add / Edit Special Day Event Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-event-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-[1rem]"
        >
          <div className="w-full max-w-[440px] rounded-[8px] border border-[#e8e8e8] bg-white p-[1.25rem] shadow-xl">
            <div className="mb-[1rem] flex items-center justify-between">
              <h2
                id="calendar-event-modal-title"
                className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] text-[#181818]"
              >
                {eventsByDate.has(draftDate)
                  ? 'Update Special Meal / Event'
                  : 'Add Special Meal / Event'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-[6px] p-[0.25rem] text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]"
              >
                <X className="size-[18px]" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="flex flex-col gap-[0.875rem]">
              <div className="flex flex-col gap-[0.375rem]">
                <label
                  htmlFor="event-date"
                  className="text-[0.75rem] font-semibold text-[#5b5b5b]"
                >
                  Date
                </label>
                <input
                  id="event-date"
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  required
                  className="h-[38px] rounded-[8px] border border-[#e8e8e8] px-[0.75rem] text-[0.875rem] text-[#181818] focus:border-[#b23801] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-[0.375rem]">
                <label
                  htmlFor="event-preset"
                  className="text-[0.75rem] font-semibold text-[#5b5b5b]"
                >
                  Event / Special Day Type
                </label>
                <select
                  id="event-preset"
                  value={
                    EVENT_TYPE_PRESETS.some((p) => p.label === draftLabel)
                      ? draftLabel
                      : 'Custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'Custom') {
                      handlePresetChange(e.target.value);
                    }
                  }}
                  className="h-[38px] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] text-[0.875rem] text-[#181818] focus:border-[#b23801] focus:outline-none"
                >
                  {EVENT_TYPE_PRESETS.map((p) => (
                    <option key={p.label} value={p.label}>
                      {p.label}
                    </option>
                  ))}
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div className="flex flex-col gap-[0.375rem]">
                <label
                  htmlFor="event-label"
                  className="text-[0.75rem] font-semibold text-[#5b5b5b]"
                >
                  Badge Title
                </label>
                <input
                  id="event-label"
                  type="text"
                  value={draftLabel}
                  onChange={(e) => setDraftLabel(e.target.value)}
                  placeholder="e.g. Special Meal, Birthday"
                  required
                  className="h-[38px] rounded-[8px] border border-[#e8e8e8] px-[0.75rem] text-[0.875rem] text-[#181818] focus:border-[#b23801] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-[0.375rem]">
                <label
                  htmlFor="event-description"
                  className="text-[0.75rem] font-semibold text-[#5b5b5b]"
                >
                  Details
                </label>
                <input
                  id="event-description"
                  type="text"
                  value={draftDescription}
                  onChange={(e) => setDraftDescription(e.target.value)}
                  placeholder="e.g. Special meal sponsored by well-wisher"
                  className="h-[38px] rounded-[8px] border border-[#e8e8e8] px-[0.75rem] text-[0.875rem] text-[#181818] focus:border-[#b23801] focus:outline-none"
                />
              </div>

              <div className="mt-[0.25rem] flex items-center justify-between gap-[0.625rem]">
                {eventsByDate.has(draftDate) ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveEvent(draftDate)}
                    className="cursor-pointer rounded-[8px] border border-[#e8e8e8] px-[0.75rem] py-[0.5rem] text-[0.75rem] font-semibold text-[#d00416] hover:bg-[#fff5f5]"
                  >
                    Revert to 2 Meals
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-[0.5rem]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-[8px] border border-[#e8e8e8] bg-white px-[0.875rem] py-[0.5rem] text-[0.75rem] font-semibold text-[#5b5b5b] hover:bg-[#fff9f2]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-[8px] bg-[#b23801] px-[1rem] py-[0.5rem] text-[0.75rem] font-semibold text-white hover:bg-[#962e00]"
                  >
                    Save Event
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
