import { ChevronDown, X } from 'lucide-react';
import calendarIcon from '../assets/calendar-icon.svg';
import dashboardIcon from '../assets/dashboard-icon.svg';
import documentIcon from '../assets/document-icon.svg';
import layersIcon from '../assets/layers-icon.svg';
import lotusLogo from '../assets/lotus-logo.png';
import mealsIcon from '../assets/meals-icon.svg';
import {
  FINANCE_SUBTABS,
  type FinanceSubtabId,
  type SidebarSectionId,
} from '../data/financePeriods';

interface SidebarProps {
  activeSection: SidebarSectionId;
  financeExpanded: boolean;
  mobileOpen: boolean;
  onToggleFinance: () => void;
  onSelectSection: (section: SidebarSectionId) => void;
  onCloseMobile: () => void;
}

type SimpleNavItem = {
  id: Exclude<SidebarSectionId, FinanceSubtabId>;
  label: string;
  icon: string;
};

const TOP_NAV_ITEMS: SimpleNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: dashboardIcon },
  { id: 'content-edit', label: 'Content Edit', icon: layersIcon },
];

const BOTTOM_NAV_ITEMS: SimpleNavItem[] = [
  { id: 'meal-management', label: 'Meal Management', icon: mealsIcon },
  { id: 'calendar', label: 'Calendar', icon: calendarIcon },
];

// Exact CSS filter matching #b23801 (rgb(178, 56, 1)) on #6d6d6d SVG strokes
const ACTIVE_BRAND_ICON_FILTER =
  'brightness(0) saturate(100%) invert(19%) sepia(100%) saturate(2700%) hue-rotate(5deg) brightness(90%) contrast(90%)';

export function Sidebar({
  activeSection,
  financeExpanded,
  mobileOpen,
  onToggleFinance,
  onSelectSection,
  onCloseMobile,
}: SidebarProps) {
  const isFinancialRecordsActive = FINANCE_SUBTABS.some(
    (subtab) => subtab.id === activeSection
  );

  const handleSelect = (section: SidebarSectionId) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderSimpleItem = (item: SimpleNavItem) => {
    const isActive = activeSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        className={`flex w-full cursor-pointer items-center gap-[0.625rem] rounded-[8.571px] px-[0.75rem] py-[0.8125rem] text-left transition-colors ${
          isActive
            ? 'bg-[#fedfbb3d] font-semibold text-[#b23801]'
            : 'font-normal text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]'
        }`}
      >
        <img
          src={item.icon}
          alt=""
          aria-hidden="true"
          className="size-[17.143px] shrink-0"
          style={isActive ? { filter: ACTIVE_BRAND_ICON_FILTER } : undefined}
        />
        <span className="whitespace-nowrap text-[0.875rem] leading-[1.25rem]">
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-30 bg-black/25 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Primary sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-[224px] shrink-0 flex-col bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        {/* Trust logo area */}
        <div className="flex h-[80px] w-full shrink-0 items-center justify-between border-b border-[#e8e8e8] px-[1.125rem]">
          <div className="flex items-center gap-[0.8125rem] overflow-hidden">
            <div className="relative size-[40px] shrink-0">
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <img
                  alt="Aapannahastham lotus"
                  className="absolute left-[-48.21%] top-[-41.07%] h-[2444.64%] w-[3257.14%] max-w-none"
                  src={lotusLogo}
                />
              </div>
            </div>
            <div className="flex flex-col items-start whitespace-nowrap">
              <p className="text-[1.125rem] font-medium leading-[1.6875rem] text-[#181818]">
                Aapannahastham
              </p>
              <p className="text-[0.875rem] font-medium leading-[1.30625rem] text-[#5b5b5b]">
                Trust Admin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-[8px] p-[0.375rem] text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818] lg:hidden"
          >
            <X className="size-[18px]" />
          </button>
        </div>

        {/* Primary navigation */}
        <nav
          aria-label="Admin Panel navigation"
          className="flex flex-1 flex-col gap-[0.5rem] overflow-y-auto border-r border-[#2424241a] px-[0.75rem] pb-[1.5rem] pt-[1rem]"
        >
          {TOP_NAV_ITEMS.map(renderSimpleItem)}

          {/* Financial Records with 5 expandable subtabs */}
          <div className="flex flex-col gap-[0.375rem]">
            <button
              type="button"
              onClick={onToggleFinance}
              aria-expanded={financeExpanded}
              className={`flex w-full cursor-pointer items-center justify-between rounded-[8.571px] px-[0.75rem] py-[0.8125rem] text-left transition-colors ${
                isFinancialRecordsActive
                  ? 'bg-[#fff9f2] font-semibold text-[#b23801]'
                  : 'font-normal text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]'
              }`}
            >
              <span className="flex items-center gap-[0.625rem]">
                <img
                  src={documentIcon}
                  alt=""
                  aria-hidden="true"
                  className={`size-[17.143px] shrink-0 ${
                    isFinancialRecordsActive ? '' : 'grayscale opacity-75'
                  }`}
                />
                <span className="whitespace-nowrap text-[0.875rem] leading-[1.25rem]">
                  Financial Records
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                strokeWidth={1.7}
                className={`size-[15px] shrink-0 transition-transform duration-150 ${
                  financeExpanded ? 'rotate-180' : ''
                } ${isFinancialRecordsActive ? 'text-[#b23801]' : 'text-[#6d6d6d]'}`}
              />
            </button>

            {financeExpanded ? (
              <div
                role="group"
                aria-label="Financial Records subtabs"
                className="ml-[1rem] flex flex-col gap-[0.25rem] border-l border-[#e8e8e8] pl-[0.625rem]"
              >
                {FINANCE_SUBTABS.map((subtab) => {
                  const isSubtabActive = activeSection === subtab.id;
                  return (
                    <button
                      key={subtab.id}
                      type="button"
                      onClick={() => handleSelect(subtab.id)}
                      className={`w-full cursor-pointer rounded-[8.571px] px-[0.625rem] py-[0.5625rem] text-left text-[0.75rem] leading-[1.125rem] transition-colors ${
                        isSubtabActive
                          ? 'bg-[#fedfbb3d] font-semibold text-[#b23801]'
                          : 'font-medium text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]'
                      }`}
                    >
                      {subtab.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {BOTTOM_NAV_ITEMS.map(renderSimpleItem)}
        </nav>
      </aside>
    </>
  );
}
