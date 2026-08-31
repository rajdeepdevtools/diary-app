import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Payment } from '../models/Payment';
import { Customer } from '../models/Customer';
import { AuditLog } from '../models/AuditLog';

export const createPayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId, date, amount, paymentMethod, transactionRef, notes } = req.body;

    const customer = await Customer.findOne({ _id: customerId, isDeleted: false });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const count = await Payment.countDocuments();
    const paymentId = `PAY-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;

    const newPayment = new Payment({
      paymentId,
      customerId,
      date: new Date(date),
      amount,
      paymentMethod,
      transactionRef,
      notes,
      createdBy: req.user?.id
    });

    await newPayment.save();

    // Adjust outstanding balance
    customer.outstandingBalance = Number((customer.outstandingBalance - amount).toFixed(2));
    await customer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Payment Added',
      entity: 'Payment',
      entityId: newPayment._id.toString(),
      details: `Received payment of ₹${amount} via ${paymentMethod} from customer ${customer.name}`
    });

    res.status(201).json({
      success: true,
      data: newPayment,
      message: 'Payment recorded and outstanding balance updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getPayments = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId } = req.query;
    const filter: any = { isDeleted: false };
    if (customerId) filter.customerId = customerId;

    const payments = await Payment.find(filter)
      .populate('customerId', 'customerId name mobile')
      .sort({ date: -1 });

    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
};
