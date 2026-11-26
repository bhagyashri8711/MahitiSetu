const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const fundRoutes = require('./routes/fundRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Load environment variables
dotenv.config();

const app = express();

// Security and utility middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, /\.vercel\.app$/] : '*',
    credentials: true,
  })
);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static document reports and inspection evidence locally
app.use('/documents', express.static(path.join(__dirname, '../frontend/public/documents')));

// Non-blocking database connection notice
app.use((req, res, next) => {
  req.isDbConnected = mongoose.connection.readyState === 1;
  next();
});

// Root API Welcome & Endpoint Navigator
app.get('/', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    service: '🏛️ MahitiSetu API - Government Fund & Public Project Transparency Portal',
    version: '1.0.0',
    status: 'online',
    database: isDbConnected ? 'connected' : 'disconnected (configure MONGO_URI in backend/.env)',
    endpoints: {
      health: 'GET /api/health',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
      },
      projects: {
        list: 'GET /api/projects',
        detail: 'GET /api/projects/:id',
        create: 'POST /api/projects',
      },
      complaints: {
        file: 'POST /api/complaints',
        track: 'GET /api/complaints/track/:trackingId',
        list: 'GET /api/complaints',
      },
      funds: {
        list: 'GET /api/funds',
        disburse: 'POST /api/funds/disburse',
      },
      analytics: {
        transparency: 'GET /api/analytics/transparency',
      },
    },
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  });
});

// API Health Check
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'online',
    service: 'MahitiSetu Government Fund & Project Transparency API',
    database: isDbConnected ? 'connected' : 'disconnected (configure MONGO_URI in backend/.env)',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/funds', fundRoutes);
app.use('/api/analytics', analyticsRoutes);

// Fallback & Error handling
app.use(notFound);
app.use(errorHandler);

// Standalone execution for local development
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  
  // Attempt DB connection and start listening
  connectDB().finally(() => {
    const server = app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`  🏛️  MahitiSetu Backend Server Online`);
      console.log(`  🚀 Port:        http://localhost:${PORT}`);
      console.log(`  🩺 Health:      http://localhost:${PORT}/api/health`);
      console.log(`  📂 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`=======================================================`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n⚠️  Port ${PORT} is currently in use by another running process.`);
        console.error(`👉  Change PORT in backend/.env (e.g. PORT=5001) or stop the process using port ${PORT}.\n`);
      } else {
        console.error('Server error:', err.message);
      }
    });
  });
}

module.exports = app;
