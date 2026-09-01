import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Customer } from '../models/Customer';
import { MilkEntry } from '../models/MilkEntry';
import { Payment } from '../models/Payment';
import { Sale } from '../models/Sale';
import { AuditLog } from '../models/AuditLog';

export const getCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, milkType, status, page = 1, limit = 10, sortBy = 'customerId', sortOrder = 'asc' } = req.query;
    
    const filter: any = { isDeleted: false };
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { customerId: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (milkType && milkType !== 'All') {
      filter.milkType = milkType;
    }
    
    if (status && status !== 'All') {
      filter.status = status;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const customers = await Customer.find(filter)
      .sort({ [sortBy as string]: sortOrder === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Customer.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: customers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, isDeleted: false });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, mobile, address, email, milkType, cowRate, buffaloRate, notes } = req.body;
    
    const count = await Customer.countDocuments();
    const customerId = `CUST-${(count + 1).toString().padStart(4, '0')}`;

    const newCustomer = new Customer({
      customerId,
      name,
      mobile,
      address,
      email,
      milkType,
      cowRate: cowRate || 0,
      buffaloRate: buffaloRate || 0,
      notes
    });

    await newCustomer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Customer Created',
      entity: 'Customer',
      entityId: newCustomer._id.toString(),
      details: `Created customer ${name} (${customerId})`
    });

    res.status(201).json({ success: true, data: newCustomer, message: 'Customer created successfully' });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, mobile, address, email, milkType, cowRate, buffaloRate, status, notes } = req.body;
    const customer = await Customer.findOne({ _id: req.params.id, isDeleted: false });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const oldValues = JSON.stringify({
      name: customer.name,
      mobile: customer.mobile,
      cowRate: customer.cowRate,
      buffaloRate: customer.buffaloRate,
      status: customer.status
    });

    customer.name = name ?? customer.name;
    customer.mobile = mobile ?? customer.mobile;
    customer.address = address ?? customer.address;
    customer.email = email ?? customer.email;
    customer.milkType = milkType ?? customer.milkType;
    customer.cowRate = cowRate ?? customer.cowRate;
    customer.buffaloRate = buffaloRate ?? customer.buffaloRate;
    customer.status = status ?? customer.status;
    customer.notes = notes ?? customer.notes;

    await customer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Customer Edited',
      entity: 'Customer',
      entityId: customer._id.toString(),
      details: `Updated details for customer ${customer.name}. Old Values: ${oldValues}`
    });

    res.status(200).json({ success: true, data: customer, message: 'Customer updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer || customer.isDeleted) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    customer.isDeleted = true;
    await customer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Customer Deleted',
      entity: 'Customer',
      entityId: customer._id.toString(),
      details: `Soft deleted customer ${customer.name} (${customer.customerId})`
    });

    res.status(200).json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getDeletedCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const customers = await Customer.find({ isDeleted: true });
    res.status(200).json({ success: true, data: customers });
  } catch (error) {
    next(error);
  }
};

export const restoreCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer || !customer.isDeleted) {
      return res.status(404).json({ success: false, message: 'Customer not found or not in trash' });
    }

    customer.isDeleted = false;
    await customer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Customer Restored',
      entity: 'Customer',
      entityId: customer._id.toString(),
      details: `Restored soft deleted customer ${customer.name}`
    });

    res.status(200).json({ success: true, message: 'Customer restored successfully' });
  } catch (error) {
    next(error);
  }
};

export const getCustomerLedger = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { from, to } = req.query;
    const customer = await Customer.findById(req.params.id);
    if (!customer || customer.isDeleted) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const startDate = from ? new Date(from as string) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endDate = to ? new Date(to as string) : new Date();

    // Opening balance calculation
    // Cumulative sum of prior (MilkEntry + Credit Sales) - Payments
    const priorMilk = await MilkEntry.aggregate([
      { $match: { customerId: customer._id, isDeleted: false, date: { $lt: startDate } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const priorSales = await Sale.aggregate([
      { $match: { customerId: customer._id, paymentMode: 'Credit / Khata', isDeleted: false, date: { $lt: startDate } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const priorPayments = await Payment.aggregate([
      { $match: { customerId: customer._id, isDeleted: false, date: { $lt: startDate } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const openingBalance = Math.floor((priorMilk[0]?.total || 0) + (priorSales[0]?.total || 0) - (priorPayments[0]?.total || 0));

    const milkEntries = await MilkEntry.find({
      customerId: customer._id,
      isDeleted: false,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const creditSales = await Sale.find({
      customerId: customer._id,
      paymentMode: 'Credit / Khata',
      isDeleted: false,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const payments = await Payment.find({
      customerId: customer._id,
      isDeleted: false,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const rawTransactions: any[] = [];

    milkEntries.forEach((entry) => {
      const entryAmount = Math.floor(entry.amount);
      rawTransactions.push({
        date: new Date(entry.date),
        type: 'Milk Entry',
        debit: entryAmount,
        credit: 0,
        details: `${entry.quantity}L ${entry.milkType} @ ₹${entry.rate}/L (${entry.shift})`
      });
    });

    creditSales.forEach((sale) => {
      const itemsDesc = sale.items.map((i: any) => `${i.quantity} ${i.unit} ${i.itemName}`).join(', ');
      rawTransactions.push({
        date: new Date(sale.date),
        type: 'Product / Feed Sale',
        debit: Math.floor(sale.totalAmount),
        credit: 0,
        details: `${itemsDesc} (${sale.invoiceNumber})`
      });
    });

    payments.forEach((payment) => {
      const paymentAmount = Math.floor(payment.amount);
      rawTransactions.push({
        date: new Date(payment.date),
        type: 'Payment Received',
        debit: 0,
        credit: paymentAmount,
        details: `${payment.paymentMethod} (${payment.paymentId})`
      });
    });

    // Chronological sorting
    rawTransactions.sort((a, b) => a.date.getTime() - b.date.getTime());

    let runningBalance = openingBalance;
    const ledger = rawTransactions.map((tx) => {
      runningBalance += tx.debit - tx.credit;
      return {
        ...tx,
        balance: Math.floor(runningBalance)
      };
    });

    res.status(200).json({
      success: true,
      data: {
        customer,
        openingBalance,
        transactions: ledger,
        closingBalance: Math.floor(runningBalance)
      }
    });
  } catch (error) {
    next(error);
  }
};
