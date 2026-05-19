const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const trainRoutes = require('./routes/trainRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

// [SIMULATION] New additive imports — existing routes untouched
const simulationRoutes = require('./routes/simulationRoutes');
const { startEngine } = require('./simulation/engine');
startEngine(); // boots the realtime crowd simulation

const adminAuthRoutes = require('./routes/admin/authRoutes');
const adminTCRoutes = require('./routes/admin/tcRoutes');
const adminRPFRoutes = require('./routes/admin/rpfRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api', trainRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/tc', adminTCRoutes);
app.use('/api/admin/rpf', adminRPFRoutes);

// [SIMULATION] Isolated simulation endpoints
app.use('/api/simulation', simulationRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'SeatSeek API is running' });
});

// Error Handling
app.use(errorHandler);

module.exports = app;
