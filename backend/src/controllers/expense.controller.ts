import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Expense } from '../models/Expense';
import { AuditLog } from '../models/AuditLog';

export const createExpense = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { date, category, amount, paymentMethod, description } = req.body;

    const count = await Expense.countDocuments();
    const expenseId = `EXP-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;

    const newExpense = new Expense({
      expenseId,
      date: new Date(date),
      category,
      amount,
      paymentMethod,
      description,
      createdBy: req.user?.id
    });

    await newExpense.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Expense Added',
      entity: 'Expense',
      entityId: newExpense._id.toString(),
      details: `Recorded expense of ₹${amount} under category ${category}`
    });

    res.status(201).json({ success: true, data: newExpense, message: 'Expense recorded successfully' });
  } catch (error) {
    next(error);
  }
};

export const getExpenses = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { category, from, to } = req.query;
    const filter: any = { isDeleted: false };

    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from as string);
      if (to) filter.date.$lte = new Date(to as string);
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.status(200).json({ success: true, data: expenses });
  } catch (error) {
    next(error);
  }
};
