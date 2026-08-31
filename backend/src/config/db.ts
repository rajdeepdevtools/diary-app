import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/anupriya-diary';
    const conn = await mongoose.connect(uri);
    console.log(`🌱 Connected to MongoDB Atlas/Local: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};
