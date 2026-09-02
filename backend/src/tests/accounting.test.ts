// cspell:ignore Khata khata
import { describe, test, expect } from '@jest/globals';

describe('Digital Dairy Accounting Calculations', () => {
  
  test('Formula 1: Milk Entry Amount (Quantity x Rate)', () => {
    const quantity = 5; // 5 Litres
    const rate = 45; // ₹45 / Litre
    
    // Quantity x Rate = Amount
    const amount = quantity * rate;
    
    expect(amount).toBe(225); // 5 L * ₹45 = ₹225
  });

  test('Formula 2: Outstanding Balance Calculation', () => {
    // Starting with 0 balance
    const openingBalance = 0;
    const milkPurchased = 4500; // ₹4500 worth of milk entry (debit)
    
    // Customer gets debited when they receive milk
    let currentOutstanding = openingBalance + milkPurchased;
    expect(currentOutstanding).toBe(4500);

    const paymentReceived = 4000; // ₹4000 payment received (credit)
    
    // Customer outstanding decreases when they pay
    currentOutstanding = currentOutstanding - paymentReceived;
    
    expect(currentOutstanding).toBe(500); // ₹4500 - ₹4000 = ₹500 outstanding
  });

  test('Formula 3: Net Profit calculation (Sales - Expenses)', () => {
    const milkSalesValue = 10000;
    const packagingExpenses = 1500;
    const transportExpenses = 800;
    
    const totalExpenses = packagingExpenses + transportExpenses;
    const netProfit = milkSalesValue - totalExpenses;
    
    expect(totalExpenses).toBe(2300);
    expect(netProfit).toBe(7700);
  });

  test('Formula 4: Initial Customer Opening Balance + Multiple Milk Entries (Cow + Buffalo)', () => {
    const initialOpeningBalance = 3500; // Past records balance
    const cowMilkEntry = Math.floor(5.5 * 45); // 5.5L @ ₹45 = ₹247
    const buffaloMilkEntry = Math.floor(4 * 65); // 4L @ ₹65 = ₹260
    const feedKhataPurchase = 1450; // Cattle feed bag on credit khata
    const paymentMade = 2000; // Paid to farmer

    const totalMilk = cowMilkEntry + buffaloMilkEntry;
    expect(totalMilk).toBe(507); // ₹247 + ₹260 = ₹507

    const finalLedgerBalance = initialOpeningBalance + totalMilk - feedKhataPurchase - paymentMade;
    expect(finalLedgerBalance).toBe(557); // 3500 + 507 - 1450 - 2000 = 557
  });
});
