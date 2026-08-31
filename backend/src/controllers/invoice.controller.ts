import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Invoice } from '../models/Invoice';
import { Customer } from '../models/Customer';
import { MilkEntry } from '../models/MilkEntry';
import { AuditLog } from '../models/AuditLog';

export const createInvoice = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId, billingPeriodStart, billingPeriodEnd, notes } = req.body;

    const customer = await Customer.findOne({ _id: customerId, isDeleted: false });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const start = new Date(billingPeriodStart);
    const end = new Date(billingPeriodEnd);

    // Fetch all milk entries in period
    const milkEntries = await MilkEntry.find({
      customerId: customer._id,
      isDeleted: false,
      date: { $gte: start, $lte: end }
    });

    if (milkEntries.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No milk entries found in this billing period to generate invoice.' 
      });
    }

    const totalQty = milkEntries.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = milkEntries.reduce((sum, item) => sum + item.amount, 0);

    const count = await Invoice.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;

    const newInvoice = new Invoice({
      invoiceNumber,
      customerId: customer._id,
      billingPeriodStart: start,
      billingPeriodEnd: end,
      totalQuantity: totalQty,
      totalAmount,
      previousOutstanding: Number((customer.outstandingBalance - totalAmount).toFixed(2)),
      finalBalance: customer.outstandingBalance,
      isPaid: false,
      notes
    });

    await newInvoice.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Invoice Generated',
      entity: 'Invoice',
      entityId: newInvoice._id.toString(),
      details: `Generated invoice ${invoiceNumber} for customer ${customer.name} (Amount: ₹${totalAmount})`
    });

    res.status(201).json({
      success: true,
      data: newInvoice,
      message: 'Invoice generated successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoices = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId } = req.query;
    const filter: any = {};
    if (customerId) filter.customerId = customerId;

    const invoices = await Invoice.find(filter)
      .populate('customerId', 'customerId name mobile address')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: invoices });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customerId', 'customerId name mobile address email');
      
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    // Retrieve corresponding detailed milk entries
    const milkEntries = await MilkEntry.find({
      customerId: invoice.customerId,
      isDeleted: false,
      date: { $gte: invoice.billingPeriodStart, $lte: invoice.billingPeriodEnd }
    }).sort({ date: 1 });

    res.status(200).json({
      success: true,
      data: {
        invoice,
        milkEntries
      }
    });
  } catch (error) {
    next(error);
  }
};
