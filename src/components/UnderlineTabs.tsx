export interface UnderlineTabItem<T extends string> {
  id: T;
  label: string;
}

interface UnderlineTabsProps<T extends string> {
  tabs: UnderlineTabItem<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Horizontal underline tab navigation matching the clean unified table layout:
 * subtle bottom border, #b23801 active text and underline, neutral grey inactive tabs.
 */
export function UnderlineTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  className = '',
}: UnderlineTabsProps<T>) {
  return (
    <div
      className={`w-full overflow-x-auto overflow-y-hidden border-b border-[#e8e8e8] px-[1.25rem] ${className}`}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex min-w-max items-center gap-[1rem] sm:gap-[1.25rem]"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={`cursor-pointer whitespace-nowrap border-b-2 px-[0.375rem] pb-[0.875rem] pt-[2px] text-[0.875rem] leading-[1.25rem] transition-colors focus:outline-none ${
                isSelected
                  ? 'border-[#b23801] font-semibold text-[#b23801]'
                  : 'border-transparent font-medium text-[#737373] hover:border-[#d5d5d5] hover:text-[#181818]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
