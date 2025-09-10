require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const seedRoutes = require('./routes/seedRoutes');
const engineerRoutes = require('./routes/engineerRoutes');
const adminRoutes = require('./routes/adminRoutes');
const clientRoutes = require('./routes/clientRoutes');
const timeTrackingRoutes = require('./routes/timeTrackingRoutes');
const contractRoutes = require('./routes/contractRoutes');
const engineerRequestRoutes = require('./routes/engineerRequestRoutes');
const clientDashboardRoutes = require('./routes/clientDashboardRoutes');
const engineerDashboardRoutes = require('./routes/engineerDashboardRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const payoutRoutes = require('./routes/payoutRoutes');
const financialRoutes = require('./routes/financialRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
mongoose.connect(process.env.DATABASE_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.DATABASE_URL
  }),
  cookie: {
    secure: false, // Set to true if using HTTPS
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/seed', seedRoutes);
app.use('/api/engineers', engineerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/time-tracking', timeTrackingRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/engineer-requests', engineerRequestRoutes);
app.use('/api/client', clientDashboardRoutes);
app.use('/api/engineer', engineerDashboardRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/financial-overview', financialRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});