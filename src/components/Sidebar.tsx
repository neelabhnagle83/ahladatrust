import { ChevronDown, Landmark, X } from 'lucide-react';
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

const EXISTING_NAV_ITEMS: {
  id: Exclude<SidebarSectionId, FinanceSubtabId>;
  label: string;
  icon: string;
  isBrandStroke?: boolean;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: dashboardIcon },
  { id: 'content-edit', label: 'Content Edit', icon: layersIcon },
  {
    id: 'financial-records',
    label: 'Financial Records',
    icon: documentIcon,
    isBrandStroke: true,
  },
  { id: 'meal-management', label: 'Meal Management', icon: mealsIcon },
  { id: 'calendar', label: 'Calendar', icon: calendarIcon },
];

export function Sidebar({
  activeSection,
  financeExpanded,
  mobileOpen,
  onToggleFinance,
  onSelectSection,
  onCloseMobile,
}: SidebarProps) {
  const isFinanceActive = FINANCE_SUBTABS.some(
    (subtab) => subtab.id === activeSection
  );

  const handleSelect = (section: SidebarSectionId) => {
    onSelectSection(section);
    onCloseMobile();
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
        <div className="flex h-[80px] w-full shrink-0 items-center justify-between border-b border-[#e8e8e8] px-[18px]">
          <div className="flex items-center gap-[13px] overflow-hidden">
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
              <p className="text-[18px] font-medium leading-[27px] text-[#181818]">
                Aapannahastham
              </p>
              <p className="text-[14px] font-medium leading-[20.9px] text-[#5b5b5b]">
                Trust Admin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-[8px] p-[6px] text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818] lg:hidden"
          >
            <X className="size-[18px]" />
          </button>
        </div>

        {/* Primary navigation */}
        <nav
          aria-label="Admin Panel navigation"
          className="flex flex-1 flex-col gap-[8px] overflow-y-auto border-r border-[#2424241a] px-[12px] pb-[24px] pt-[16px]"
        >
          {EXISTING_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const iconClass = item.isBrandStroke
              ? isActive
                ? ''
                : 'grayscale opacity-75'
              : isActive
                ? 'brightness-75 sepia saturate-200'
                : '';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full cursor-pointer items-center gap-[10px] rounded-[8.571px] px-[12px] py-[13px] text-left transition-colors ${
                  isActive
                    ? 'bg-[#fedfbb3d] font-semibold text-[#b23801]'
                    : 'font-normal text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]'
                }`}
              >
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className={`size-[17.143px] shrink-0 ${iconClass}`}
                />
                <span className="text-[14px] leading-[21px] whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* New Finance section with 5 expandable subtabs */}
          <div className="flex flex-col gap-[6px]">
            <button
              type="button"
              onClick={onToggleFinance}
              aria-expanded={financeExpanded}
              className={`flex w-full cursor-pointer items-center justify-between rounded-[8.571px] px-[12px] py-[13px] text-left transition-colors ${
                isFinanceActive
                  ? 'bg-[#fff9f2] font-semibold text-[#b23801]'
                  : 'font-normal text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]'
              }`}
            >
              <span className="flex items-center gap-[10px]">
                <Landmark
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className={`size-[17.143px] shrink-0 ${
                    isFinanceActive ? 'text-[#b23801]' : 'text-[#6d6d6d]'
                  }`}
                />
                <span className="text-[14px] leading-[21px] whitespace-nowrap">
                  Finance
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                strokeWidth={1.7}
                className={`size-[15px] shrink-0 transition-transform duration-150 ${
                  financeExpanded ? 'rotate-180' : ''
                } ${isFinanceActive ? 'text-[#b23801]' : 'text-[#6d6d6d]'}`}
              />
            </button>

            {financeExpanded ? (
              <div
                role="group"
                aria-label="Finance subtabs"
                className="ml-[16px] flex flex-col gap-[4px] border-l border-[#e8e8e8] pl-[10px]"
              >
                {FINANCE_SUBTABS.map((subtab) => {
                  const isSubtabActive = activeSection === subtab.id;
                  return (
                    <button
                      key={subtab.id}
                      type="button"
                      onClick={() => handleSelect(subtab.id)}
                      className={`w-full cursor-pointer rounded-[8.571px] px-[10px] py-[9px] text-left text-[13px] leading-[18px] transition-colors ${
                        isSubtabActive
                          ? 'bg-[#fedfbb3d] font-semibold text-[#b23801]'
                          : 'font-normal text-[#6d6d6d] hover:bg-[#fff9f2] hover:text-[#181818]'
                      }`}
                    >
                      {subtab.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </nav>
      </aside>
    </>
  );
}
