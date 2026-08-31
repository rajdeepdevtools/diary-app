'use client';

import React, { useState, useMemo } from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { Navigation } from '../components/Navigation';

// Modular Dashboard Components
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { QuickActions } from '../components/dashboard/QuickActions';
import { KpiGrid } from '../components/dashboard/KpiGrid';
import { MilkCollectionChart } from '../components/dashboard/MilkCollectionChart';
import { RevenueChart } from '../components/dashboard/RevenueChart';
import { MilkDistribution } from '../components/dashboard/MilkDistribution';
import { OutstandingCustomers } from '../components/dashboard/OutstandingCustomers';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { ExpenseAnalytics } from '../components/dashboard/ExpenseAnalytics';
import { BusinessInsights } from '../components/dashboard/BusinessInsights';
import { TodoWidget } from '../components/dashboard/TodoWidget';
import { BusinessHealth } from '../components/dashboard/BusinessHealth';
import { TodaySummary } from '../components/dashboard/TodaySummary';

// Services
import { 
  getDashboardSummary, 
  getDashboardTrends,
  getRecentTransactions,
  getOutstandingCustomers,
  getExpenseAnalytics,
  getDashboardInsights
} from '../services/dashboard.service';

const containerVariants: any = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } }
};

export default function Dashboard() {
  const [dateRange, setDateRange] = useState('Today');

  const { fromDate, toDate } = useMemo(() => {
    let from = '';
    const to = new Date().toISOString();
    const today = new Date();

    if (dateRange === 'Today') {
      from = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    } else if (dateRange === 'Yesterday') {
      const y = new Date(today.setDate(today.getDate() - 1));
      from = new Date(y.setHours(0, 0, 0, 0)).toISOString();
    } else if (dateRange === '7days') {
      from = new Date(today.setDate(today.getDate() - 7)).toISOString();
    } else if (dateRange === 'ThisWeek') {
      const first = today.getDate() - today.getDay();
      from = new Date(today.setDate(first)).toISOString();
    } else if (dateRange === 'LastWeek') {
      const first = today.getDate() - today.getDay() - 7;
      from = new Date(today.setDate(first)).toISOString();
    } else if (dateRange === 'Month') {
      from = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
    } else if (dateRange === 'LastMonth') {
      from = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString();
    } else if (dateRange === 'ThisYear') {
      from = new Date(today.getFullYear(), 0, 1).toISOString();
    }
    
    return { fromDate: from, toDate: to };
  }, [dateRange]);

  // Fetch all data
  const { data: summaryData } = useSWR(['summary', fromDate, toDate], () => getDashboardSummary({ from: fromDate, to: toDate }).then(res => res?.data), { refreshInterval: 5000 });
  const { data: trendsData } = useSWR(['trends', fromDate, toDate], () => getDashboardTrends({ from: fromDate, to: toDate }).then(res => res?.data), { refreshInterval: 5000 });
  const { data: transactionsData } = useSWR('recentTransactions', () => getRecentTransactions().then(res => res?.data), { refreshInterval: 5000 });
  const { data: outstandingData } = useSWR('outstandingCustomers', () => getOutstandingCustomers().then(res => res?.data), { refreshInterval: 10000 });
  const { data: expensesData } = useSWR(['expenseAnalytics', fromDate, toDate], () => getExpenseAnalytics({ from: fromDate, to: toDate }).then(res => res?.data), { refreshInterval: 10000 });
  const { data: insightsData } = useSWR('dashboardInsights', () => getDashboardInsights().then(res => res?.data), { refreshInterval: 15000 });

  return (
    <Navigation>
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Row 1: Dashboard Header (Greeting & Period Filter) */}
        <motion.div variants={itemVariants}>
          <DashboardHeader dateRange={dateRange} setDateRange={setDateRange} />
        </motion.div>

        {/* Row 2: KPI Grid (6 metrics) */}
        <motion.div variants={itemVariants}>
          <KpiGrid summary={summaryData || {}} trends={trendsData || []} />
        </motion.div>

        {/* Row 3: Quick Actions */}
        <motion.div variants={itemVariants}>
          <QuickActions />
        </motion.div>

        {/* Row 4: Charts Grid (Milk Collection Trend, Revenue & Collection, Milk Distribution) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div variants={itemVariants} className="h-full">
            <MilkCollectionChart data={trendsData || []} />
          </motion.div>
          
          <motion.div variants={itemVariants} className="h-full">
            <RevenueChart data={trendsData || []} />
          </motion.div>

          <motion.div variants={itemVariants} className="h-full">
            <MilkDistribution data={trendsData || []} />
          </motion.div>
        </div>

        {/* Row 5: Finance/Outstanding Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div variants={itemVariants} className="h-full">
            <OutstandingCustomers customers={outstandingData || []} />
          </motion.div>

          <motion.div variants={itemVariants} className="h-full">
            <RecentTransactions transactions={transactionsData || []} />
          </motion.div>
          
          <motion.div variants={itemVariants} className="h-full">
            <ExpenseAnalytics expenses={expensesData || []} />
          </motion.div>
        </div>

        {/* Row 6: Bottom Insights/Widgets Grid (Business Health, Smart Insights, Summary, Todo) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 pb-12">
          <motion.div variants={itemVariants} className="h-full">
            <BusinessHealth />
          </motion.div>

          <motion.div variants={itemVariants} className="h-full">
            <BusinessInsights insights={insightsData || []} />
          </motion.div>
          
          <motion.div variants={itemVariants} className="h-full">
            <TodaySummary summary={summaryData || {}} />
          </motion.div>

          <motion.div variants={itemVariants} className="h-full">
            <TodoWidget />
          </motion.div>
        </div>

      </motion.div>
    </Navigation>
  );
}
