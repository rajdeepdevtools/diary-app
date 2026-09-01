import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Sale } from '../models/Sale';
import { Customer } from '../models/Customer';
import { AuditLog } from '../models/AuditLog';

export const createSale = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId, customerName, customerMobile, items, paymentMode, date, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please add at least one item to the sale.' });
    }

    // Format items with integer precision
    const processedItems = items.map((item: any) => {
      const qty = Number(item.quantity) || 1;
      const rate = Number(item.rate) || 0;
      const amount = Math.floor(qty * rate);
      return {
        itemName: item.itemName,
        category: item.category || 'Cattle Feed (Panshuahar)',
        quantity: qty,
        unit: item.unit || 'Bags',
        rate,
        amount
      };
    });

    const totalAmount = processedItems.reduce((sum, it) => sum + it.amount, 0);

    let finalCustomerName = customerName || 'Walk-in Cash Customer';
    let finalCustomerMobile = customerMobile || '';
    let customerDoc = null;

    if (customerId) {
      customerDoc = await Customer.findOne({ _id: customerId, isDeleted: false });
      if (customerDoc) {
        finalCustomerName = customerDoc.name;
        finalCustomerMobile = customerDoc.mobile || finalCustomerMobile;
      }
    }

    const isCredit = paymentMode === 'Credit / Khata';
    const paymentStatus = isCredit ? 'Unpaid (Khata)' : 'Paid';

    const count = await Sale.countDocuments();
    const invoiceNumber = `SALE-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;

    const newSale = new Sale({
      invoiceNumber,
      date: date ? new Date(date) : new Date(),
      customerId: customerId || undefined,
      customerName: finalCustomerName,
      customerMobile: finalCustomerMobile,
      items: processedItems,
      totalAmount,
      paymentMode: paymentMode || 'Cash',
      paymentStatus,
      notes,
      createdBy: req.user?.id
    });

    await newSale.save();

    // If Credit sale, deduct sale amount from customer's khata / balance
    if (isCredit && customerDoc) {
      customerDoc.outstandingBalance = Math.floor(Number(customerDoc.outstandingBalance) - totalAmount);
      await customerDoc.save();
    }

    await AuditLog.create({
      user: req.user?.id,
      action: 'Sale Recorded',
      entity: 'Sale',
      entityId: newSale._id.toString(),
      details: `Created sale ${invoiceNumber} for ${finalCustomerName} - ₹${totalAmount} (${paymentMode})`
    });

    res.status(201).json({
      success: true,
      data: newSale,
      message: `🎉 Sale recorded successfully! Bill No: ${invoiceNumber}`
    });
  } catch (error) {
    next(error);
  }
};

export const getSales = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId, paymentMode, paymentStatus, from, to } = req.query;
    const filter: any = { isDeleted: false };

    if (customerId) filter.customerId = customerId;
    if (paymentMode) filter.paymentMode = paymentMode;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from as string);
      if (to) {
        const toDate = new Date(to as string);
        toDate.setHours(23, 59, 59, 999);
        filter.date.$lte = toDate;
      }
    }

    const sales = await Sale.find(filter)
      .populate('customerId', 'customerId name mobile address')
      .sort({ date: -1 });

    res.status(200).json({ success: true, data: sales });
  } catch (error) {
    next(error);
  }
};

export const getSaleById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const sale = await Sale.findOne({ _id: req.params.id, isDeleted: false })
      .populate('customerId', 'customerId name mobile address');

    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale receipt not found.' });
    }

    res.status(200).json({ success: true, data: sale });
  } catch (error) {
    next(error);
  }
};

export const deleteSale = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const sale = await Sale.findOne({ _id: req.params.id, isDeleted: false });
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale not found.' });
    }

    // If Credit sale was cancelled/deleted, restore customer's balance
    if (sale.paymentMode === 'Credit / Khata' && sale.customerId) {
      const customer = await Customer.findById(sale.customerId);
      if (customer) {
        customer.outstandingBalance = Math.floor(Number(customer.outstandingBalance) + sale.totalAmount);
        await customer.save();
      }
    }

    sale.isDeleted = true;
    await sale.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Sale Deleted',
      entity: 'Sale',
      entityId: sale._id.toString(),
      details: `Deleted sale ${sale.invoiceNumber} of value ₹${sale.totalAmount}`
    });

    res.status(200).json({ success: true, message: 'Sale receipt cancelled / deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
