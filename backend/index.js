require('dotenv').config();
const express = require("express");
const app = express()
const cors = require('cors')
const path = require('path');

require('./models/db')
const authRouter = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const courseRoutes = require('./routes/courseRoutes')
const enrollmentRoutes = require('./routes/enrollmentRoutes')
const paymentRoutes = require('./routes/paymentRoutes')
const esewaRoutes = require('./routes/esewaRoutes')
const revenueRoutes = require('./routes/revenueRoutes')
const adminRoutes = require('./routes/adminRoutes')

const port = process.env.PORT || 3000;

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3000'],
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api', authRouter)
app.use('/api', userRoutes)
app.use('/api', courseRoutes)
app.use('/api', enrollmentRoutes)
app.use('/api', paymentRoutes)
app.use('/api', esewaRoutes)
app.use('/api', revenueRoutes)
app.use('/api', adminRoutes)

// Serve static files from storage folder
app.use('/storage', express.static(path.join(__dirname, 'storage')));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    success: false,
    error: err.message || 'Internal server error' 
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`API available at http://localhost:${port}/api`);
  console.log(`Progress tracking: /api/:courseId/lesson/:lessonId/track`);
});