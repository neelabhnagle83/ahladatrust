import { useMemo, useState } from 'react';
import { ExportMenuButton } from '../components/ExportMenuButton';
import { PeriodSelect } from '../components/PeriodSelect';
import { ReportTable, type TableColumn } from '../components/ReportTable';
import { UnderlineTabs } from '../components/UnderlineTabs';
import {
  BUDGET_PERIOD_OPTIONS,
  CONTRIBUTION_PLANNING_TABS,
  CONTRIBUTION_PLAN_PERIODS,
  REPORTING_PERIODS,
  SAMPLE_BUDGETS,
  SAMPLE_CONTRIBUTION_PLANS,
  SAMPLE_MEMBERS,
  SAMPLE_POSITION_AS_ON_TODAY,
  formatInr,
  getSampleReceiptsByPeriod,
  type BudgetRow,
  type ContributionPlanningTabId,
  type ContributionPlanRow,
  type PositionRow,
  type ReceiptRow,
  type SampleMember,
} from '../data/financePeriods';
import {
  exportContributionPlanToExcel,
  exportContributionPlanToPdf,
} from '../utils/exportContributionPlan';

function sumBy<T>(items: T[], selector: (item: T) => number): number {
  return items.reduce((acc, item) => acc + selector(item), 0);
}

export function ContributionPlanningPage() {
  const [activeTab, setActiveTab] =
    useState<ContributionPlanningTabId>('budget-by-period');
  const [budgetPeriodId, setBudgetPeriodId] = useState<string>(
    BUDGET_PERIOD_OPTIONS[0].id
  );
  const [receiptsPeriodId, setReceiptsPeriodId] = useState<string>(
    REPORTING_PERIODS[0].id
  );
  const [contributionPlanPeriodId, setContributionPlanPeriodId] =
    useState<string>(CONTRIBUTION_PLAN_PERIODS[0].id);

  const selectedBudgetPeriod =
    BUDGET_PERIOD_OPTIONS.find((p) => p.id === budgetPeriodId) ??
    BUDGET_PERIOD_OPTIONS[0];

  const selectedReceiptsPeriod =
    REPORTING_PERIODS.find((p) => p.id === receiptsPeriodId) ??
    REPORTING_PERIODS[0];

  const selectedContributionPlanPeriod =
    CONTRIBUTION_PLAN_PERIODS.find((p) => p.id === contributionPlanPeriodId) ??
    CONTRIBUTION_PLAN_PERIODS[0];

  const visibleBudgets = useMemo(
    () =>
      budgetPeriodId === 'all-periods'
        ? SAMPLE_BUDGETS
        : SAMPLE_BUDGETS.filter((row) => row.periodId === budgetPeriodId),
    [budgetPeriodId]
  );

  const budgetColumns: TableColumn<BudgetRow>[] = useMemo(
    () => [
      {
        key: 'period',
        label: 'Period',
        minWidthClass: 'min-w-[230px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.period}</span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'from',
        label: 'From',
        minWidthClass: 'min-w-[115px]',
        render: (row) => row.from,
      },
      {
        key: 'to',
        label: 'To',
        minWidthClass: 'min-w-[115px]',
        render: (row) => row.to,
      },
      {
        key: 'capitalExpenditure',
        label: 'Capital Expenditure (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[185px]',
        render: (row) => formatInr(row.capitalExpenditure),
        renderFooter: () =>
          formatInr(sumBy(visibleBudgets, (r) => r.capitalExpenditure)),
      },
      {
        key: 'mealsDistribution',
        label: 'Meals Distribution (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[180px]',
        render: (row) => formatInr(row.mealsDistribution),
        renderFooter: () =>
          formatInr(sumBy(visibleBudgets, (r) => r.mealsDistribution)),
      },
      {
        key: 'total',
        label: 'Total (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(sumBy(visibleBudgets, (r) => r.total)),
      },
    ],
    [visibleBudgets]
  );

  const memberColumns: TableColumn<SampleMember>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[170px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'name',
        label: 'Name (as it appears in the bank statement)',
        minWidthClass: 'min-w-[310px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.bankStatementName}
          </span>
        ),
      },
      {
        key: 'shareUnits',
        label: 'Share Units',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) => row.shareUnits,
        renderFooter: () => sumBy(SAMPLE_MEMBERS, (m) => m.shareUnits),
      },
      {
        key: 'shareOfContribution',
        label: 'Share of Contribution',
        align: 'right',
        minWidthClass: 'min-w-[170px]',
        render: (row) => row.shareLabel,
        renderFooter: () => '100.00%',
      },
    ],
    []
  );

  const receiptRows = useMemo(
    () => getSampleReceiptsByPeriod(receiptsPeriodId),
    [receiptsPeriodId]
  );

  const receiptsColumns: TableColumn<ReceiptRow>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[160px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'min-w-[210px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(sumBy(receiptRows, (r) => r.bank)),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(sumBy(receiptRows, (r) => r.cash)),
      },
      {
        key: 'total',
        label: 'Total (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(sumBy(receiptRows, (r) => r.total)),
      },
    ],
    [receiptRows]
  );

  const contributionPlanRows = useMemo(
    () => SAMPLE_CONTRIBUTION_PLANS[contributionPlanPeriodId] ?? [],
    [contributionPlanPeriodId]
  );

  const contributionPlanColumns: TableColumn<ContributionPlanRow>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'w-[175px] min-w-[175px]',
        stickyClass: 'sticky left-0',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'w-[195px] min-w-[195px]',
        stickyClass: 'sticky left-[175px]',
        isStickyDivider: true,
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'share',
        label: 'Share',
        align: 'right',
        minWidthClass: 'min-w-[115px]',
        render: (row) => row.share,
        renderFooter: () => '100.00%',
      },
      {
        key: 'previousBalance',
        label: 'Previous Balance (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[185px]',
        render: (row) => formatInr(row.previousBalance),
        renderFooter: () =>
          formatInr(sumBy(contributionPlanRows, (r) => r.previousBalance)),
      },
      {
        key: 'capitalExpenditureShare',
        label: 'Capital Expenditure Share (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[230px]',
        render: (row) => formatInr(row.capitalExpenditureShare),
        renderFooter: () =>
          formatInr(
            sumBy(contributionPlanRows, (r) => r.capitalExpenditureShare)
          ),
      },
      {
        key: 'mealsDistributionShare',
        label: 'Meals Distribution Share (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[220px]',
        render: (row) => formatInr(row.mealsDistributionShare),
        renderFooter: () =>
          formatInr(
            sumBy(contributionPlanRows, (r) => r.mealsDistributionShare)
          ),
      },
      {
        key: 'totalToBeContributed',
        label: 'Total to be Contributed (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[220px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.totalToBeContributed)}
          </span>
        ),
        renderFooter: () =>
          formatInr(
            sumBy(contributionPlanRows, (r) => r.totalToBeContributed)
          ),
      },
      {
        key: 'contributed',
        label: 'Contributed (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[160px]',
        render: (row) => formatInr(row.contributed),
        renderFooter: () =>
          formatInr(sumBy(contributionPlanRows, (r) => r.contributed)),
      },
      {
        key: 'balance',
        label: 'Balance (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.balance),
        renderFooter: () =>
          formatInr(sumBy(contributionPlanRows, (r) => r.balance)),
      },
      {
        key: 'adjustedBetweenMembers',
        label: 'Adjusted Between Members (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[240px]',
        render: (row) => formatInr(row.adjustedBetweenMembers),
        renderFooter: () =>
          formatInr(
            sumBy(contributionPlanRows, (r) => r.adjustedBetweenMembers)
          ),
      },
      {
        key: 'finalBalanceCarriedForward',
        label: 'Final Balance Carried Forward (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[250px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.finalBalanceCarriedForward)}
          </span>
        ),
        renderFooter: () =>
          formatInr(
            sumBy(contributionPlanRows, (r) => r.finalBalanceCarriedForward)
          ),
      },
    ],
    [contributionPlanRows]
  );

  const positionColumns: TableColumn<PositionRow>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[155px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'min-w-[190px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'shareOfBudgets',
        label: 'Share of Budgets (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[175px]',
        render: (row) => formatInr(row.shareOfBudgets),
        renderFooter: () =>
          formatInr(sumBy(SAMPLE_POSITION_AS_ON_TODAY, (r) => r.shareOfBudgets)),
      },
      {
        key: 'contributed',
        label: 'Contributed (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) => formatInr(row.contributed),
        renderFooter: () =>
          formatInr(sumBy(SAMPLE_POSITION_AS_ON_TODAY, (r) => r.contributed)),
      },
      {
        key: 'adjustedBetweenMembers',
        label: 'Adjusted Between Members (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[215px]',
        render: (row) => formatInr(row.adjustedBetweenMembers),
        renderFooter: () =>
          formatInr(
            sumBy(SAMPLE_POSITION_AS_ON_TODAY, (r) => r.adjustedBetweenMembers)
          ),
      },
      {
        key: 'balanceToBeContributed',
        label: 'Balance to be Contributed (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[205px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.balanceToBeContributed)}
          </span>
        ),
        renderFooter: () =>
          formatInr(
            sumBy(SAMPLE_POSITION_AS_ON_TODAY, (r) => r.balanceToBeContributed)
          ),
      },
    ],
    []
  );

  return (
    <div className="flex w-full flex-col gap-[1.25rem]">
      {/* Page Heading & Subtitle */}
      <div className="flex flex-col gap-[0.25rem]">
        <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
          Founders &amp; Managing Trustees: Contribution Planning
        </h1>
        <p className="text-[0.75rem] font-medium leading-[1.125rem] text-[#6d6d6d]">
          As on 21 November 2026
        </p>
      </div>

      {/* Unified Tabs + Filter Toolbar + Table Layout */}
      <div className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
        <UnderlineTabs
          tabs={CONTRIBUTION_PLANNING_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
          ariaLabel="Contribution Planning sections"
          className="rounded-t-[8px] pt-[1.125rem]"
        />

        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="w-full"
        >
          {activeTab === 'budget-by-period' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1.25rem]">
                <PeriodSelect
                  id="budget-period-select"
                  ariaLabel="Select Period"
                  value={budgetPeriodId}
                  options={BUDGET_PERIOD_OPTIONS}
                  onChange={setBudgetPeriodId}
                  className="w-full sm:w-[310px]"
                />
              </div>

              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={budgetColumns}
                  rows={visibleBudgets}
                  showFooter
                  embedded
                  tableAriaLabel={`Budget by Period table for ${selectedBudgetPeriod.label}`}
                />
              </div>
            </>
          ) : null}

          {activeTab === 'members-contribution-shares' ? (
            <div className="overflow-hidden rounded-b-[8px]">
              <ReportTable
                columns={memberColumns}
                rows={SAMPLE_MEMBERS}
                showFooter
                embedded
                tableAriaLabel="Members & Contribution Shares table"
              />
            </div>
          ) : null}

          {activeTab === 'receipts-by-period' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1.25rem]">
                <PeriodSelect
                  id="receipts-period-select"
                  ariaLabel="Reporting Period"
                  value={receiptsPeriodId}
                  options={REPORTING_PERIODS}
                  onChange={setReceiptsPeriodId}
                  className="w-full sm:w-[330px]"
                />
              </div>

              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={receiptsColumns}
                  rows={receiptRows}
                  showFooter
                  embedded
                  tableAriaLabel={`Receipts by Period table for ${selectedReceiptsPeriod.label}`}
                />
              </div>
            </>
          ) : null}

          {activeTab === 'contribution-plan' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1.25rem]">
                <PeriodSelect
                  id="contribution-plan-period-select"
                  ariaLabel="Select Contribution Period"
                  value={contributionPlanPeriodId}
                  options={CONTRIBUTION_PLAN_PERIODS}
                  onChange={setContributionPlanPeriodId}
                  className="w-full sm:w-[440px]"
                />
                <ExportMenuButton
                  onExportExcel={() =>
                    exportContributionPlanToExcel(
                      selectedContributionPlanPeriod.label,
                      contributionPlanRows
                    )
                  }
                  onExportPdf={() =>
                    exportContributionPlanToPdf(
                      selectedContributionPlanPeriod.label,
                      contributionPlanRows
                    )
                  }
                />
              </div>

              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={contributionPlanColumns}
                  rows={contributionPlanRows}
                  showFooter
                  embedded
                  tableAriaLabel={`Contribution Plan table for ${selectedContributionPlanPeriod.label}`}
                />
              </div>
            </>
          ) : null}

          {activeTab === 'position-as-on-today' ? (
            <>
              <ReportTable
                columns={positionColumns}
                rows={SAMPLE_POSITION_AS_ON_TODAY}
                showFooter
                embedded
                tableAriaLabel="Position as on Today consolidated table"
              />
              <div className="rounded-b-[8px] border-t border-[#e8e8e8] bg-white px-[1.25rem] py-[0.75rem]">
                <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
                  Positive balance = still to contribute. Negative balance =
                  contributed more than the share.
                </p>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
