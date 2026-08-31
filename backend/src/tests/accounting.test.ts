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
});
