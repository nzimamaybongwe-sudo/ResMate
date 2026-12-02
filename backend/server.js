const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const matchesRoutes = require('./routes/matches');
const campusRoutes = require('./routes/campus');
const adminRoutes = require('./routes/admin');
const messagesRoutes = require('./routes/messages');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  })
);
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/matches', matchesRoutes);
app.use('/api/campus', campusRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messages', messagesRoutes);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'ResMate API is running!' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ResMate API running at http://localhost:${PORT}`);
});
