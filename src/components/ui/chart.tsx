import * as React from 'react';
import * as RechartsPrimitive from 'recharts';
import { cn } from '../../lib/utils';

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: string;
  };
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />');
  }
  return context;
}

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorEntries = Object.entries(config).filter(
    ([, item]) => Boolean(item.color)
  );
  if (!colorEntries.length) return null;

  const cssRules = colorEntries
    .map(([key, item]) => `--color-${key}: ${item.color};`)
    .join('\n  ');

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `[data-chart="${id}"] {\n  ${cssRules}\n}`,
      }}
    />
  );
}

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    config: ChartConfig;
    children: React.ComponentProps<
      typeof RechartsPrimitive.ResponsiveContainer
    >['children'];
  }
>(({ id, className, children, config, ...props }, ref) => {
  const uniqueId = React.useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`;

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        ref={ref}
        className={cn(
          'flex w-full justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-[#6d6d6d] [&_.recharts-cartesian-grid_line[stroke="#ccc"]]:stroke-[#efeae4] [&_.recharts-curve.recharts-tooltip-cursor]:stroke-[#e8e8e8] [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-[#fff9f2] [&_.recharts-surface]:outline-none',
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = 'ChartContainer';

const ChartTooltip = RechartsPrimitive.Tooltip;

export interface ChartTooltipPayloadItem {
  name?: string;
  dataKey?: string | number;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

interface ChartTooltipContentProps extends React.ComponentProps<'div'> {
  active?: boolean;
  payload?: ChartTooltipPayloadItem[];
  label?: string | number;
  hideLabel?: boolean;
  labelFormatter?: (
    label: string | number | undefined,
    payload: ChartTooltipPayloadItem[]
  ) => React.ReactNode;
  valueFormatter?: (value: number | string | undefined) => React.ReactNode;
  footerContent?: (payload: ChartTooltipPayloadItem[]) => React.ReactNode;
}

const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  ChartTooltipContentProps
>(
  (
    {
      active,
      payload = [],
      label,
      className,
      hideLabel = false,
      labelFormatter,
      valueFormatter,
      footerContent,
    },
    ref
  ) => {
    const { config } = useChart();

    if (!active || !payload?.length) {
      return null;
    }

    const resolvedLabel = labelFormatter ? labelFormatter(label, payload) : label;

    return (
      <div
        ref={ref}
        className={cn(
          'min-w-[175px] rounded-[8px] border border-[#e0dcd7] bg-white px-[12px] py-[9px] text-[12px] shadow-[0_10px_24px_-6px_rgba(24,24,24,0.14)]',
          className
        )}
      >
        {!hideLabel && resolvedLabel !== undefined ? (
          <div className="mb-[6px] font-semibold text-[#181818]">
            {resolvedLabel}
          </div>
        ) : null}

        <div className="flex flex-col gap-[4px]">
          {payload.map((item, idx) => {
            const key = String(item.dataKey ?? item.name ?? idx);
            const itemConfig = config[key];
            const indicatorColor = item.color || itemConfig?.color || '#b23801';
            const displayLabel = itemConfig?.label ?? item.name ?? key;
            const displayValue = valueFormatter
              ? valueFormatter(item.value)
              : item.value;

            return (
              <div
                key={key}
                className="flex items-center justify-between gap-[16px]"
              >
                <span className="flex items-center gap-[6px] text-[#6d6d6d]">
                  <span
                    className="inline-block size-[8px] shrink-0 rounded-[2px]"
                    style={{ backgroundColor: indicatorColor }}
                  />
                  <span>{displayLabel}</span>
                </span>
                <span className="font-medium tabular-nums text-[#181818]">
                  {displayValue}
                </span>
              </div>
            );
          })}
        </div>

        {footerContent ? (
          <div className="mt-[6px] border-t border-[#f0ece8] pt-[6px]">
            {footerContent(payload)}
          </div>
        ) : null}
      </div>
    );
  }
);
ChartTooltipContent.displayName = 'ChartTooltipContent';

const ChartLegend = RechartsPrimitive.Legend;

interface ChartLegendPayloadItem {
  value?: string;
  dataKey?: string | number;
  color?: string;
}

const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    payload?: ChartLegendPayloadItem[];
  }
>(({ className, payload = [] }, ref) => {
  const { config } = useChart();

  if (!payload?.length) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-wrap items-center justify-end gap-[18px]',
        className
      )}
    >
      {payload.map((item, idx) => {
        const key = String(item.dataKey ?? item.value ?? idx);
        const itemConfig = config[key];
        const color = item.color || itemConfig?.color || '#b23801';

        return (
          <div
            key={key}
            className="flex items-center gap-[6px] text-[12px] font-medium text-[#181818]"
          >
            <span
              className="inline-block size-[10px] shrink-0 rounded-[2px]"
              style={{ backgroundColor: color }}
            />
            <span>{itemConfig?.label ?? item.value}</span>
          </div>
        );
      })}
    </div>
  );
});
ChartLegendContent.displayName = 'ChartLegendContent';

export {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
};
