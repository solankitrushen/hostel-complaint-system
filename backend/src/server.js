require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const prisma = require('./prisma');

if (!process.env.DATABASE_URL?.trim() || !process.env.JWT_SECRET?.trim()) {
  console.error('DATABASE_URL and JWT_SECRET must be set before starting the server.');
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);
app.use('/uploads', express.static('src/uploads'));

const complaintRoutes = require('./routes/complaint.routes');
app.use('/api/complaints', complaintRoutes);

const statsRoutes = require('./routes/stats.routes');
app.use('/api/stats', statsRoutes);

const userRoutes = require('./routes/user.routes');
app.use('/api/users', userRoutes);

app.get('/health', async (req, res) => {
  try {
    await prisma.user.findFirst({ select: { id: true } });
    res.sendStatus(200);
  } catch (err) {
    console.error('Database health check failed:', err.code || err.errorCode || err.name);
    res.sendStatus(503);
  }
});

const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
app.get('/{*splat}', (req, res) => {
  res.sendFile('index.html', { root: frontendDist });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
