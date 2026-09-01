import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { MilkEntry } from '../models/MilkEntry';
import { Customer } from '../models/Customer';
import { AuditLog } from '../models/AuditLog';

export const createMilkEntry = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId, date, milkType, quantity, rate, shift, notes } = req.body;

    const customer = await Customer.findOne({ _id: customerId, isDeleted: false });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const entryDate = new Date(date);
    const startOfDay = new Date(entryDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(entryDate.setHours(23, 59, 59, 999));

    // Prevent duplicate entries for same customer, date, and shift
    const duplicate = await MilkEntry.findOne({
      customerId,
      date: { $gte: startOfDay, $lte: endOfDay },
      shift,
      isDeleted: false
    });

    if (duplicate) {
      return res.status(409).json({ 
        success: false, 
        message: `Milk entry already exists for this customer in the ${shift} shift on this date.` 
      });
    }

    // Backend validates the calculation - store amount strictly as integer ignoring decimal fraction
    const amount = Math.floor(Number(quantity) * Number(rate));

    const newEntry = new MilkEntry({
      date: new Date(date),
      customerId,
      milkType,
      quantity,
      rate,
      amount,
      shift,
      notes,
      createdBy: req.user?.id
    });

    await newEntry.save();

    // Increment customer balance (integer precision)
    customer.outstandingBalance = Math.floor(Number(customer.outstandingBalance) + amount);
    await customer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Milk Entry Added',
      entity: 'MilkEntry',
      entityId: newEntry._id.toString(),
      details: `Added ${quantity}L ${milkType} milk at rate ₹${rate}/L for customer ${customer.name} (Amount: ₹${amount})`
    });

    res.status(201).json({
      success: true,
      data: newEntry,
      message: 'Milk entry recorded successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const bulkMilkEntry = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { date, shift, entries } = req.body;
    
    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({ success: false, message: 'Entries must be a valid array' });
    }

    const entryDate = new Date(date);
    const startOfDay = new Date(entryDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(entryDate.setHours(23, 59, 59, 999));

    const savedEntries = [];

    for (const item of entries) {
      const { customerId, quantity, rate, milkType } = item;
      if (!quantity || quantity <= 0) continue;

      const customer = await Customer.findOne({ _id: customerId, isDeleted: false });
      if (!customer) continue;

      // Check duplicate
      const duplicate = await MilkEntry.findOne({
        customerId,
        date: { $gte: startOfDay, $lte: endOfDay },
        shift,
        isDeleted: false
      });

      if (duplicate) continue; // Skip to prevent accidental duplicate entries

      const amount = Math.floor(Number(quantity) * Number(rate));

      const newEntry = new MilkEntry({
        date: new Date(date),
        customerId,
        milkType,
        quantity,
        rate,
        amount,
        shift,
        createdBy: req.user?.id
      });

      await newEntry.save();

      customer.outstandingBalance = Math.floor(Number(customer.outstandingBalance) + amount);
      await customer.save();

      savedEntries.push(newEntry);
    }

    await AuditLog.create({
      user: req.user?.id,
      action: 'Bulk Milk Entries Added',
      entity: 'MilkEntry',
      entityId: 'BULK',
      details: `Recorded ${savedEntries.length} milk entries in bulk for date ${date} (${shift} shift)`
    });

    res.status(201).json({
      success: true,
      data: savedEntries,
      message: `Successfully recorded ${savedEntries.length} milk entries`
    });
  } catch (error) {
    next(error);
  }
};

export const getMilkEntries = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { customerId, date, milkType, shift } = req.query;
    const filter: any = { isDeleted: false };

    if (customerId) filter.customerId = customerId;
    if (milkType) filter.milkType = milkType;
    if (shift) filter.shift = shift;

    if (date) {
      const entryDate = new Date(date as string);
      const startOfDay = new Date(entryDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(entryDate.setHours(23, 59, 59, 999));
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const entries = await MilkEntry.find(filter)
      .populate('customerId', 'customerId name mobile')
      .sort({ date: -1 });

    res.status(200).json({ success: true, data: entries });
  } catch (error) {
    next(error);
  }
};

export const updateMilkEntry = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { quantity, rate, milkType, shift, date } = req.body;
    const entry = await MilkEntry.findOne({ _id: req.params.id, isDeleted: false });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Milk entry not found' });
    }

    const customer = await Customer.findById(entry.customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const oldAmount = entry.amount;
    const newAmount = Math.floor(Number(quantity) * Number(rate));

    entry.quantity = quantity ?? entry.quantity;
    entry.rate = rate ?? entry.rate;
    entry.amount = newAmount;
    entry.milkType = milkType ?? entry.milkType;
    entry.shift = shift ?? entry.shift;
    entry.date = date ? new Date(date) : entry.date;

    await entry.save();

    // Adjust outstanding balance (integer precision)
    customer.outstandingBalance = Math.floor(Number(customer.outstandingBalance) - oldAmount + newAmount);
    await customer.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Milk Entry Edited',
      entity: 'MilkEntry',
      entityId: entry._id.toString(),
      details: `Updated milk entry. Old Amount: ₹${oldAmount}, New Amount: ₹${newAmount}`
    });

    res.status(200).json({ success: true, data: entry, message: 'Milk entry updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteMilkEntry = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const entry = await MilkEntry.findOne({ _id: req.params.id, isDeleted: false });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Milk entry not found' });
    }

    const customer = await Customer.findById(entry.customerId);
    if (customer) {
      customer.outstandingBalance = Number((customer.outstandingBalance - entry.amount).toFixed(2));
      await customer.save();
    }

    entry.isDeleted = true;
    await entry.save();

    await AuditLog.create({
      user: req.user?.id,
      action: 'Milk Entry Deleted',
      entity: 'MilkEntry',
      entityId: entry._id.toString(),
      details: `Soft deleted milk entry of value ₹${entry.amount} for customer ${customer?.name}`
    });

    res.status(200).json({ success: true, message: 'Milk entry deleted successfully' });
  } catch (error) {
    next(error);
  }
};
