import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  FINANCE_SUBTABS,
  type SidebarSectionId,
} from './data/financePeriods';
import { BankTransactionSummaryPage } from './pages/BankTransactionSummaryPage';
import { ContributionPlanningPage } from './pages/ContributionPlanningPage';
import { DonationsByFinancialYearPage } from './pages/DonationsByFinancialYearPage';
import { DonorsSummaryPage } from './pages/DonorsSummaryPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { ReceiptsSummaryPage } from './pages/ReceiptsSummaryPage';

const EXISTING_SECTION_META: Record<
  'dashboard' | 'content-edit' | 'financial-records' | 'meal-management' | 'calendar',
  { title: string; subtitle: string; message: string }
> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of Aapannahastham Trust operations and key metrics.',
    message:
      'Existing Admin Panel Dashboard section. Use Finance → Contribution Planning in the sidebar to view the new Financial Records module.',
  },
  'content-edit': {
    title: 'Content Edit',
    subtitle: 'Manage public website sections and trust announcements.',
    message: 'Existing Admin Panel Content Edit section.',
  },
  'financial-records': {
    title: 'Financial Records',
    subtitle:
      'Track donations, expenses and fund utilization with complete transparency.',
    message:
      'Existing Financial Records view preserved. Open Finance → Contribution Planning in the left sidebar for Page 01 of the new Finance module.',
  },
  'meal-management': {
    title: 'Meal Management',
    subtitle: 'Plan and record daily meal distribution activities.',
    message: 'Existing Admin Panel Meal Management section.',
  },
  calendar: {
    title: 'Calendar',
    subtitle: 'Upcoming trust events, celebrations, and schedules.',
    message: 'Existing Admin Panel Calendar section.',
  },
};

export function App() {
  const [activeSection, setActiveSection] = useState<SidebarSectionId>(
    'contribution-planning'
  );
  const [financeExpanded, setFinanceExpanded] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const handleSelectSection = (section: SidebarSectionId) => {
    setActiveSection(section);
    if (FINANCE_SUBTABS.some((tab) => tab.id === section)) {
      setFinanceExpanded(true);
    }
  };

  const renderContent = () => {
    if (activeSection === 'contribution-planning') {
      return <ContributionPlanningPage />;
    }

    if (activeSection === 'donations-by-financial-year') {
      return <DonationsByFinancialYearPage />;
    }

    if (activeSection === 'donors-summary') {
      return <DonorsSummaryPage />;
    }

    if (activeSection === 'receipts-summary') {
      return <ReceiptsSummaryPage />;
    }

    if (activeSection === 'bank-transaction-summary') {
      return <BankTransactionSummaryPage />;
    }

    const existingMeta = EXISTING_SECTION_META[activeSection];

    return (
      <PlaceholderPage
        title={existingMeta.title}
        subtitle={existingMeta.subtitle}
        message={existingMeta.message}
      />
    );
  };

  return (
    <div className="flex min-h-screen w-full bg-[#fffbfa] text-[#181818]">
      <Sidebar
        activeSection={activeSection}
        financeExpanded={financeExpanded}
        mobileOpen={mobileMenuOpen}
        onToggleFinance={() => setFinanceExpanded((prev) => !prev)}
        onSelectSection={handleSelectSection}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-[16px] pb-[40px] pt-[18px] sm:px-[20px]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
