import { useEffect, useRef, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';

export interface TableColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right';
  minWidthClass?: string;
  /**
   * Optional sticky positioning classes for leading identifier columns
   * on horizontally scrollable tables (e.g. Role and Name).
   */
  stickyClass?: string;
  isStickyDivider?: boolean;
  allowWrap?: boolean;
  render?: (row: T) => React.ReactNode;
  renderFooter?: () => React.ReactNode;
}

interface ReportTableProps<T> {
  columns: TableColumn<T>[];
  rows?: T[];
  showFooter?: boolean;
  embedded?: boolean;
  emptyMessage?: string;
  tableAriaLabel: string;
}

/**
 * Financial report table built on shadcn Table primitives, preserving the exact
 * Aapannahastham table borders, #fff9f2 header & Total row, sticky columns, and spacing.
 */
export function ReportTable<T>({
  columns,
  rows = [],
  showFooter = false,
  embedded = false,
  emptyMessage = 'No records to display',
  tableAriaLabel,
}: ReportTableProps<T>) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState<number | null>(null);
  const [hasHorizontalScroll, setHasHorizontalScroll] = useState(false);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateDimensions = () => {
      setViewportWidth(el.clientWidth);
      setHasHorizontalScroll(el.scrollWidth > el.clientWidth + 1);
    };

    updateDimensions();

    const observer = new ResizeObserver(updateDimensions);
    observer.observe(el);
    return () => observer.disconnect();
  }, [columns.length, rows.length]);

  const getDividerClass = (col: TableColumn<T>) => {
    if (!col.isStickyDivider) return '';
    return hasHorizontalScroll
      ? 'shadow-[4px_0_8px_-4px_rgba(24,24,24,0.12)] border-r border-[#e8e8e8]'
      : 'border-r border-[#e8e8e8]';
  };

  const wrapperClass = embedded
    ? 'w-full overflow-hidden'
    : 'w-full overflow-hidden rounded-[8px] border border-[#e8e8e8] bg-white';

  return (
    <div className={wrapperClass}>
      <div
        ref={scrollContainerRef}
        className="w-full overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label={tableAriaLabel}
      >
        <Table>
          <TableHeader>
            <TableRow className="h-[44px] border-b border-[#e8e8e8] bg-[#fff9f2]">
              {columns.map((col) => {
                const alignClass =
                  col.align === 'right' ? 'text-right' : 'text-left';
                const stickyHeaderClasses = col.stickyClass
                  ? `${col.stickyClass} z-20 bg-[#fff9f2]`
                  : '';

                return (
                  <TableHead
                    key={col.key}
                    scope="col"
                    className={`whitespace-nowrap px-[1.25rem] py-[0.75rem] align-middle text-[0.75rem] font-semibold leading-[1rem] tracking-[0.01em] text-[#5b5b5b] first:pl-[1.5rem] last:pr-[1.5rem] ${alignClass} ${col.minWidthClass ?? ''} ${stickyHeaderClasses} ${getDividerClass(col)}`}
                  >
                    {col.label}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-0">
                  <div
                    className="sticky left-0 flex items-center justify-center px-[1rem] py-[2.625rem] text-center text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]"
                    style={
                      viewportWidth && hasHorizontalScroll
                        ? { width: `${viewportWidth}px` }
                        : undefined
                    }
                  >
                    {emptyMessage}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, rowIndex) => (
                <TableRow
                  key={rowIndex}
                  className="group border-b border-[#e8e8e8] last:border-b-0 hover:bg-[#fffbfa]"
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === 'right' ? 'text-right' : 'text-left';
                    const stickyCellClasses = col.stickyClass
                      ? `${col.stickyClass} z-10 bg-white group-hover:bg-[#fffbfa]`
                      : '';

                    return (
                      <TableCell
                        key={col.key}
                        className={`${col.allowWrap ? 'whitespace-normal break-words' : 'whitespace-nowrap'} px-[1.25rem] py-[0.875rem] align-middle text-[0.875rem] font-normal leading-[1.25rem] tabular-nums text-[#4a4a4a] first:pl-[1.5rem] last:pr-[1.5rem] ${alignClass} ${col.minWidthClass ?? ''} ${stickyCellClasses} ${getDividerClass(col)}`}
                      >
                        {col.render ? col.render(row) : '—'}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
          {showFooter && rows.length > 0 ? (
            <TableFooter>
              <TableRow className="border-t border-[#e8e8e8] bg-[#fff9f2]">
                {columns.map((col) => {
                  const alignClass =
                    col.align === 'right' ? 'text-right' : 'text-left';
                  const stickyFooterClasses = col.stickyClass
                    ? `${col.stickyClass} z-10 bg-[#fff9f2]`
                    : '';

                  return (
                    <TableCell
                      key={col.key}
                      className={`whitespace-nowrap px-[1.25rem] py-[0.875rem] align-middle text-[0.875rem] font-bold leading-[1.25rem] tabular-nums text-[#b23801] first:pl-[1.5rem] last:pr-[1.5rem] ${alignClass} ${col.minWidthClass ?? ''} ${stickyFooterClasses} ${getDividerClass(col)}`}
                    >
                      {col.renderFooter ? col.renderFooter() : ''}
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>
    </div>
  );
}
