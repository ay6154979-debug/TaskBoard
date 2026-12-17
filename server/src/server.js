import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { getJwtSecret } from './middleware/authMiddleware.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  getJwtSecret();
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`TaskBoard MERN API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start TaskBoard server:', err.message);
  process.exit(1);
});
