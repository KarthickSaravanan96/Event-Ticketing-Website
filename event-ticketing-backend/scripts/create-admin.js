const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const createAdmin = async () => {
    try {
        console.log('🔧 Creating admin user...\n');

        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventhub');
        console.log('✅ Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: 'admin@eventhub.com' });
        if (existingAdmin) {
            console.log('ℹ️  Admin user already exists:');
            console.log(`   Email: ${existingAdmin.email}`);
            console.log(`   Role: ${existingAdmin.role}`);
            console.log(`   Name: ${existingAdmin.firstName} ${existingAdmin.lastName}`);
            return;
        }

        // Create admin user
        const adminUser = new User({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@eventhub.com',
            password: 'admin123', // This will be hashed automatically
            role: 'admin',
            isEmailVerified: true
        });

        await adminUser.save();

        console.log('✅ Admin user created successfully!');
        console.log('📋 Admin Details:');
        console.log('   Email: admin@eventhub.com');
        console.log('   Password: admin123');
        console.log('   Role: admin');
        console.log('');
        console.log('🎉 You can now login as admin to manage events!');

    } catch (error) {
        console.error('❌ Error creating admin user:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
        process.exit(0);
    }
};

// Run if this file is executed directly
if (require.main === module) {
    createAdmin();
}

module.exports = createAdmin;