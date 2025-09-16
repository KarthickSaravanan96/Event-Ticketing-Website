const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Import routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: [
        process.env.CLIENT_URL || 'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002'
    ],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ 
        message: 'EventHub API is running!', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({ 
        message: 'Something went wrong!', 
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false,
        message: 'Route not found',
        path: req.originalUrl
    });
});

// Database connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventhub', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return true;
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
        console.log('💡 To fix this:');
        console.log('   1. Install MongoDB: https://www.mongodb.com/try/download/community');
        console.log('   2. Start MongoDB service');
        console.log('   3. Or use MongoDB Atlas (cloud): https://www.mongodb.com/atlas');
        console.log('\n⚠️  Server will continue without database (some features may not work)');
        return false;
    }
};

// Start server
const startServer = async () => {
    const dbConnected = await connectDB();
    
    app.listen(PORT, () => {
        console.log(`\n🚀 EventHub API Server running on port ${PORT}`);
        console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
        console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
        
        if (dbConnected) {
            console.log(`🎉 Full functionality available with database`);
        } else {
            console.log(`⚠️  Limited functionality - database not connected`);
        }
        
        console.log('\n👀 Endpoints available:');
        console.log('   POST /api/auth/signup - User registration');
        console.log('   POST /api/auth/login - User login');
        console.log('   GET  /api/auth/me - Get current user');
        console.log('   GET  /api/events - Get all events');
        console.log('   GET  /api/events/:id - Get event by ID');
        console.log('   POST /api/events/:id/book - Book event tickets');
    });
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log('Unhandled Promise Rejection: ', err.message);
    // Close server & exit process
    server.close(() => {
        process.exit(1);
    });
});

startServer();