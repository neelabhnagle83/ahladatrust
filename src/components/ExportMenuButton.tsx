import { ChevronDown, FileSpreadsheet, FileText } from 'lucide-react';
import { useState } from 'react';
import exportIcon from '../assets/export-icon.svg';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface ExportMenuButtonProps {
  onExportExcel: () => void;
  onExportPdf: () => void;
}

/**
 * Export button powered by shadcn/Radix DropdownMenu matching the
 * Financial Records Export styling with Excel & PDF options.
 */
export function ExportMenuButton({
  onExportExcel,
  onExportPdf,
}: ExportMenuButtonProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setHovered(false);
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-[0.5rem] rounded-[8px] border border-[#b23801] bg-white px-[0.875rem] text-[0.75rem] font-semibold leading-[1.125rem] text-[#b23801] transition-colors hover:bg-[#fff9f2] focus:outline-none"
        >
          <img
            src={exportIcon}
            alt=""
            aria-hidden="true"
            className="size-[16px] shrink-0"
          />
          <span>Export</span>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={2}
            className={`size-[14px] shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <DropdownMenuItem onSelect={onExportExcel}>
          <FileSpreadsheet
            aria-hidden="true"
            className="size-[15px] shrink-0 text-[#b23801]"
          />
          <span>Excel (.xlsx)</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator
          className={hovered ? 'bg-transparent' : 'bg-[#f0ece8]'}
        />
        <DropdownMenuItem onSelect={onExportPdf}>
          <FileText
            aria-hidden="true"
            className="size-[15px] shrink-0 text-[#b23801]"
          />
          <span>PDF (.pdf)</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
