import mongoose from 'mongoose';
import { User } from '../models/User';
import { Customer } from '../models/Customer';
import { Business } from '../models/Business';
import { MilkEntry } from '../models/MilkEntry';
import { Payment } from '../models/Payment';
import { Expense } from '../models/Expense';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/anupriya-diary';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('🌱 Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Business.deleteMany({});
    await MilkEntry.deleteMany({});
    await Payment.deleteMany({});
    await Expense.deleteMany({});

    console.log('🧹 Cleaned existing database entries');

    // 1. Create Default Business Profile
    const business = new Business({
      businessName: 'ANUPRIYA SABAR DIARY & PANSHUAHAR KENDRA',
      ownerName: 'Anurudh Kumar',
      mobile: '8651693758',
      address: 'Khanjahanpur, Near Petrol Tank, Manpur, Gaya - 823003, Bihar, India',
      defaultCowRate: 45,
      defaultBuffaloRate: 60,
      invoiceFooter: 'Thank you for your business. Anupriya Sabar Diary.'
    });
    await business.save();
    console.log('✅ Created Business Profile settings');

    // 2. Create default OWNER Account
    const passwordHash = await bcrypt.hash('Jai$Sri#Ram@2026%Gaya', 10);
    const owner = new User({
      username: 'anupriyadiary@2026',
      email: 'anurudh@anupriyadiary.com',
      mobile: '8651693758',
      passwordHash,
      role: 'OWNER',
      isActive: true
    });
    await owner.save();
    console.log('✅ Created Default Owner User (username: anupriyadiary@2026, password: Jai$Sri#Ram@2026%Gaya)');

    // 3. Create Sample Customers
    const customer1 = new Customer({
      customerId: 'CUST-0001',
      name: 'Rahul Kumar',
      mobile: '9876543210',
      address: 'Khanjahanpur, Gaya',
      milkType: 'Cow',
      cowRate: 45,
      buffaloRate: 0,
      outstandingBalance: 1125
    });
    await customer1.save();

    const customer2 = new Customer({
      customerId: 'CUST-0002',
      name: 'Ramesh Singh',
      mobile: '8877665544',
      address: 'Near Petrol Tank, Gaya',
      milkType: 'Buffalo',
      cowRate: 0,
      buffaloRate: 60,
      outstandingBalance: 1200
    });
    await customer2.save();

    const customer3 = new Customer({
      customerId: 'CUST-0003',
      name: 'Santosh Yadav',
      mobile: '7766554433',
      address: 'Manpur, Gaya',
      milkType: 'Both',
      cowRate: 45,
      buffaloRate: 60,
      outstandingBalance: 0
    });
    await customer3.save();
    console.log('✅ Created Sample Customers (Rahul Kumar, Ramesh Singh, Santosh Yadav)');

    // 4. Create Milk Entries (Cow: 5L * 5 days = 25L * 45 = 1125 for customer1)
    const baseDate = new Date();
    for (let i = 0; i < 5; i++) {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() - i);

      await new MilkEntry({
        date,
        customerId: customer1._id,
        milkType: 'Cow',
        quantity: 5,
        rate: 45,
        amount: 225,
        shift: i % 2 === 0 ? 'Morning' : 'Evening',
        createdBy: owner._id
      }).save();
    }
    console.log('✅ Created 5 Milk Entries for Rahul Kumar');

    // 5. Create Buffalo milk entries for customer2 (4 days * 5L = 20L * 60 = 1200)
    for (let i = 0; i < 4; i++) {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() - i);

      await new MilkEntry({
        date,
        customerId: customer2._id,
        milkType: 'Buffalo',
        quantity: 5,
        rate: 60,
        amount: 300,
        shift: 'Morning',
        createdBy: owner._id
      }).save();
    }
    console.log('✅ Created 4 Milk Entries for Ramesh Singh');

    // 6. Create some sample expenses
    await new Expense({
      expenseId: 'EXP-2026-0001',
      date: new Date(),
      category: 'Feed',
      amount: 1500,
      paymentMethod: 'Cash',
      description: 'Purchased 2 bags of cow feed mixture',
      createdBy: owner._id
    }).save();

    await new Expense({
      expenseId: 'EXP-2026-0002',
      date: new Date(),
      category: 'Electricity',
      amount: 450,
      paymentMethod: 'UPI',
      description: 'Monthly electricity bill payment for dairy stable',
      createdBy: owner._id
    }).save();

    console.log('✅ Created Sample Expenses (Feed, Electricity)');

    console.log('🌱 Seeding process complete!');
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seed();
