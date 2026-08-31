import app from './app';
import { connectDB } from './config/db';
import dotenv from 'dotenv';
import http from 'http';
import https from 'https';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Self-ping helper to keep the Render free tier container active
const startSelfPing = () => {
  const selfUrl = process.env.SELF_URL;
  if (!selfUrl) {
    console.log('ℹ️ SELF_URL is not configured in environment. Self-ping heartbeat is disabled.');
    return;
  }

  console.log(`💓 Initializing liveness ping heartbeat for: ${selfUrl}`);

  // Ping every 10 minutes (600,000 ms) to keep the container awake
  setInterval(() => {
    try {
      const client = selfUrl.startsWith('https') ? https : http;
      client.get(selfUrl, (res) => {
        console.log(`💓 Heartbeat ping successful. Status code: ${res.statusCode}`);
      }).on('error', (err) => {
        console.error('❌ Heartbeat ping failed:', err.message);
      });
    } catch (err) {
      console.error('❌ Error executing heartbeat self-ping:', err);
    }
  }, 10 * 60 * 1000);
};

// Connect to MongoDB and start listening
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    startSelfPing();
  });
});
