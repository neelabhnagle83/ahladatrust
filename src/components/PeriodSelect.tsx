import { Check } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import calendarTopbarIcon from '../assets/calendar-topbar-icon.svg';
import chevronDownIcon from '../assets/chevron-down-icon.svg';
import type { PeriodOption } from '../data/financePeriods';

interface PeriodSelectProps {
  id: string;
  ariaLabel: string;
  value: string;
  options: PeriodOption[];
  onChange: (value: string) => void;
  showCalendarIcon?: boolean;
  className?: string;
}

/**
 * Custom accessible dropdown matching the Admin Panel palette:
 * rounded container, soft elevation, line-separated items with dividers hidden
 * around hovered or selected rows, warm highlight and checkmark.
 */
export function PeriodSelect({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  showCalendarIcon = false,
  className = '',
}: PeriodSelectProps) {
  const [open, setOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedIndex = options.findIndex((option) => option.id === value);
  const selectedOption = options[selectedIndex] ?? options[0];

  useEffect(() => {
    if (!open) {
      setHoveredIndex(null);
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const currentIndex = options.findIndex((o) => o.id === value);
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        const nextIndex =
          (currentIndex + delta + options.length) % options.length;
        onChange(options[nextIndex].id);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, options, value, onChange]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-[38px] w-full cursor-pointer items-center justify-between gap-[0.625rem] rounded-[8px] border bg-white px-[0.875rem] text-left text-[0.75rem] font-medium leading-[1.125rem] text-[#181818] transition-colors focus:outline-none ${
          open
            ? 'border-[#b23801] ring-2 ring-[#b23801]/10'
            : 'border-[#e8e8e8] hover:border-[#d5d5d5]'
        }`}
      >
        <span className="flex min-w-0 items-center gap-[0.625rem]">
          {showCalendarIcon ? (
            <img
              src={calendarTopbarIcon}
              alt=""
              aria-hidden="true"
              className="size-[18px] shrink-0"
            />
          ) : null}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <img
          src={chevronDownIcon}
          alt=""
          aria-hidden="true"
          className={`size-[15px] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={ariaLabel}
          onMouseLeave={() => setHoveredIndex(null)}
          className="absolute left-0 right-0 top-full z-30 mt-[0.375rem] max-h-[280px] overflow-y-auto rounded-[8px] border border-[#e0dcd7] bg-white p-[0.375rem] shadow-[0_12px_30px_-6px_rgba(24,24,24,0.14),0_2px_8px_-2px_rgba(24,24,24,0.06)]"
        >
          {options.map((option, index) => {
            const isSelected = option.id === value;
            const hasNext = index < options.length - 1;
            const isHighlighted = (idx: number) =>
              idx === selectedIndex || idx === hoveredIndex;
            const hideDivider =
              isHighlighted(index) || isHighlighted(index + 1);

            return (
              <Fragment key={option.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onClick={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-[0.75rem] rounded-[6px] px-[0.75rem] py-[0.5625rem] text-left text-[0.75rem] leading-[1.125rem] transition-colors ${
                    isSelected
                      ? 'bg-[#fedfbb3d] font-semibold text-[#b23801]'
                      : 'font-normal text-[#181818] hover:bg-[#fff9f2] hover:text-[#b23801]'
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected ? (
                    <Check
                      aria-hidden="true"
                      strokeWidth={2.2}
                      className="size-[15px] shrink-0 text-[#b23801]"
                    />
                  ) : null}
                </button>
                {hasNext ? (
                  <div
                    aria-hidden="true"
                    className={`my-[2px] h-px transition-colors ${
                      hideDivider ? 'bg-transparent' : 'bg-[#f0ece8]'
                    }`}
                  />
                ) : null}
              </Fragment>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
