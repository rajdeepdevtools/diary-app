import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { MilkEntry } from '../models/MilkEntry';
import { Payment } from '../models/Payment';
import { Expense } from '../models/Expense';
import { Customer } from '../models/Customer';

const calculatePercentageChange = (current: number, previous: number) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { from, to } = req.query;

    const startDate = from ? new Date(from as string) : new Date(new Date().setHours(0, 0, 0, 0));
    const endDate = to ? new Date(to as string) : new Date(new Date().setHours(23, 59, 59, 999));
    
    const timeDiff = endDate.getTime() - startDate.getTime();
    const previousStartDate = new Date(startDate.getTime() - timeDiff);
    const previousEndDate = new Date(endDate.getTime() - timeDiff);

    // Current Period
    const milkStats = await MilkEntry.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, totalQty: { $sum: '$quantity' }, totalValue: { $sum: '$amount' } } }
    ]);
    const paymentStats = await Payment.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, totalReceived: { $sum: '$amount' } } }
    ]);
    const expenseStats = await Expense.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, totalSpent: { $sum: '$amount' } } }
    ]);
    
    // Previous Period
    const prevMilkStats = await MilkEntry.aggregate([
      { $match: { isDeleted: false, date: { $gte: previousStartDate, $lte: previousEndDate } } },
      { $group: { _id: null, totalQty: { $sum: '$quantity' }, totalValue: { $sum: '$amount' } } }
    ]);
    const prevPaymentStats = await Payment.aggregate([
      { $match: { isDeleted: false, date: { $gte: previousStartDate, $lte: previousEndDate } } },
      { $group: { _id: null, totalReceived: { $sum: '$amount' } } }
    ]);

    // Customers outstanding sum
    const totalCustomers = await Customer.countDocuments({ isDeleted: false });
    const outstandingStats = await Customer.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: null, totalOutstanding: { $sum: '$outstandingBalance' } } }
    ]);

    const todayMilk = milkStats[0]?.totalQty || 0;
    const prevMilk = prevMilkStats[0]?.totalQty || 0;
    
    const milkValue = milkStats[0]?.totalValue || 0;
    const prevMilkValue = prevMilkStats[0]?.totalValue || 0;
    
    const collections = paymentStats[0]?.totalReceived || 0;
    const prevCollections = prevPaymentStats[0]?.totalReceived || 0;
    
    const expenses = expenseStats[0]?.totalSpent || 0;
    const outstanding = outstandingStats[0]?.totalOutstanding || 0;
    const netProfit = milkValue - expenses;

    res.status(200).json({
      success: true,
      data: {
        todayMilk: `${Number(todayMilk.toFixed(2))} L`,
        milkChange: Number(calculatePercentageChange(todayMilk, prevMilk).toFixed(2)),
        milkValue: Number(milkValue.toFixed(2)),
        milkValueChange: Number(calculatePercentageChange(milkValue, prevMilkValue).toFixed(2)),
        collections: Number(collections.toFixed(2)),
        collectionsChange: Number(calculatePercentageChange(collections, prevCollections).toFixed(2)),
        expenses: Number(expenses.toFixed(2)),
        outstanding: Number(outstanding.toFixed(2)),
        netProfit: Number(netProfit.toFixed(2)),
        totalCustomers
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardTrends = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { from, to } = req.query;
    const startDate = from ? new Date(from as string) : new Date(new Date().setDate(new Date().getDate() - 7));
    const endDate = to ? new Date(to as string) : new Date();

    const milkTrend = await MilkEntry.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          cowMilk: {
            $sum: { $cond: [{ $eq: ['$milkType', 'Cow'] }, '$quantity', 0] }
          },
          buffaloMilk: {
            $sum: { $cond: [{ $eq: ['$milkType', 'Buffalo'] }, '$quantity', 0] }
          },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const paymentTrend = await Payment.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Merge trends
    const mergedTrendMap = new Map();
    milkTrend.forEach(item => {
      mergedTrendMap.set(item._id, { date: item._id, cowMilk: item.cowMilk, buffaloMilk: item.buffaloMilk, revenue: item.revenue, payments: 0 });
    });
    
    paymentTrend.forEach(item => {
      if (mergedTrendMap.has(item._id)) {
        mergedTrendMap.get(item._id).payments = item.amount;
      } else {
        mergedTrendMap.set(item._id, { date: item._id, cowMilk: 0, buffaloMilk: 0, revenue: 0, payments: item.amount });
      }
    });

    const finalTrends = Array.from(mergedTrendMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    res.status(200).json({
      success: true,
      data: finalTrends.map(item => ({
        date: item.date,
        cowMilk: Number(item.cowMilk.toFixed(2)),
        buffaloMilk: Number(item.buffaloMilk.toFixed(2)),
        revenue: Number(item.revenue.toFixed(2)),
        payments: Number(item.payments.toFixed(2))
      }))
    });
  } catch (error) {
    next(error);
  }
};

export const getRecentTransactions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const milkEntries = await MilkEntry.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('customerId', 'name phone')
      .lean();
      
    const payments = await Payment.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('customerId', 'name phone')
      .lean();
      
    const expenses = await Expense.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const formattedMilk = milkEntries.map(m => ({
      id: m._id,
      type: 'Milk',
      description: 'Milk Collection',
      person: (m.customerId as any)?.name || 'Unknown',
      date: m.date,
      createdAt: m.createdAt,
      amount: m.amount,
      status: 'completed'
    }));

    const formattedPayments = payments.map(p => ({
      id: p._id,
      type: 'Payment',
      description: 'Payment Received',
      person: (p.customerId as any)?.name || 'Unknown',
      date: p.date,
      createdAt: p.createdAt,
      amount: p.amount,
      status: 'completed'
    }));

    const formattedExpenses = expenses.map(e => ({
      id: e._id,
      type: 'Expense',
      description: e.category,
      person: 'Vendor',
      date: e.date,
      createdAt: e.createdAt,
      amount: -e.amount,
      status: 'completed'
    }));

    const allTransactions = [...formattedMilk, ...formattedPayments, ...formattedExpenses]
      .sort((a, b) => new Date(b.createdAt as any).getTime() - new Date(a.createdAt as any).getTime())
      .slice(0, 15);

    res.status(200).json({
      success: true,
      data: allTransactions
    });
  } catch (error) {
    next(error);
  }
};

export const getOutstandingCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const customers = await Customer.find({ isDeleted: false, outstandingBalance: { $gt: 0 } })
      .sort({ outstandingBalance: -1 })
      .limit(5)
      .select('name customerId outstandingBalance updatedAt phone')
      .lean();
      
    res.status(200).json({
      success: true,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

export const getExpenseAnalytics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { from, to } = req.query;
    const startDate = from ? new Date(from as string) : new Date(new Date().setHours(0, 0, 0, 0));
    const endDate = to ? new Date(to as string) : new Date(new Date().setHours(23, 59, 59, 999));
    
    const expenses = await Expense.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: '$category', totalAmount: { $sum: '$amount' } } },
      { $sort: { totalAmount: -1 } }
    ]);
    
    res.status(200).json({
      success: true,
      data: expenses.map(e => ({
        category: e._id,
        amount: e.totalAmount
      }))
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardInsights = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Generate basic insights based on current data
    const insights = [];
    
    const outstandingCount = await Customer.countDocuments({ isDeleted: false, outstandingBalance: { $gt: 2000 } });
    if (outstandingCount > 0) {
      insights.push({
        type: 'warning',
        title: 'Outstanding Alert',
        message: `${outstandingCount} customers have outstanding balances above ₹2,000.`,
        action: 'View Customers',
        link: '/customers'
      });
    }

    res.status(200).json({
      success: true,
      data: insights
    });
  } catch (error) {
    next(error);
  }
};
