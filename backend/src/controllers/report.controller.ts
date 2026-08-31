import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { MilkEntry } from '../models/MilkEntry';
import { Payment } from '../models/Payment';
import { Expense } from '../models/Expense';

export const getDailyReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date as string) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const milkEntries = await MilkEntry.find({
      isDeleted: false,
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate('customerId', 'customerId name');

    const payments = await Payment.find({
      isDeleted: false,
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate('customerId', 'customerId name');

    const expenses = await Expense.find({
      isDeleted: false,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    const totalCowQty = milkEntries
      .filter(m => m.milkType === 'Cow')
      .reduce((sum, item) => sum + item.quantity, 0);

    const totalBuffaloQty = milkEntries
      .filter(m => m.milkType === 'Buffalo')
      .reduce((sum, item) => sum + item.quantity, 0);

    const totalSales = milkEntries.reduce((sum, item) => sum + item.amount, 0);
    const totalPayments = payments.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

    res.status(200).json({
      success: true,
      data: {
        date: startOfDay.toISOString().split('T')[0],
        totalCowQuantity: Number(totalCowQty.toFixed(2)),
        totalBuffaloQuantity: Number(totalBuffaloQty.toFixed(2)),
        totalSalesValue: Number(totalSales.toFixed(2)),
        totalPaymentsReceived: Number(totalPayments.toFixed(2)),
        totalExpensesPaid: Number(totalExpenses.toFixed(2)),
        milkEntries,
        payments,
        expenses
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getProfitLossReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { from, to } = req.query;
    const startDate = from ? new Date(from as string) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endDate = to ? new Date(to as string) : new Date();

    const milkSales = await MilkEntry.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, amount: { $sum: '$amount' } } }
    ]);

    const paymentsCollected = await Payment.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, amount: { $sum: '$amount' } } }
    ]);

    const totalExpenses = await Expense.aggregate([
      { $match: { isDeleted: false, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, amount: { $sum: '$amount' } } }
    ]);

    const salesValue = milkSales[0]?.amount || 0;
    const collections = paymentsCollected[0]?.amount || 0;
    const expenses = totalExpenses[0]?.amount || 0;

    res.status(200).json({
      success: true,
      data: {
        billingPeriodStart: startDate,
        billingPeriodEnd: endDate,
        milkSalesValue: Number(salesValue.toFixed(2)),
        cashCollected: Number(collections.toFixed(2)),
        expensesPaid: Number(expenses.toFixed(2)),
        netAccountingProfit: Number((salesValue - expenses).toFixed(2)),
        netCashProfit: Number((collections - expenses).toFixed(2))
      }
    });
  } catch (error) {
    next(error);
  }
};
