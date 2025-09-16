const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    // Reference to the user who made the booking
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required for booking']
    },
    
    // Reference to the booked event
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: [true, 'Event is required for booking']
    },
    
    // Booking details
    bookingId: {
        type: String,
        unique: true,
        required: true
    },
    
    // Ticket details
    tickets: [{
        tierName: {
            type: String,
            required: [true, 'Ticket tier name is required']
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [1, 'Quantity must be at least 1']
        },
        pricePerTicket: {
            type: Number,
            required: [true, 'Price per ticket is required'],
            min: [0, 'Price cannot be negative']
        },
        subtotal: {
            type: Number,
            required: [true, 'Subtotal is required'],
            min: [0, 'Subtotal cannot be negative']
        }
    }],
    
    // Payment information
    totalAmount: {
        type: Number,
        required: [true, 'Total amount is required'],
        min: [0, 'Total amount cannot be negative']
    },
    
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending'
    },
    
    paymentMethod: {
        type: String,
        enum: ['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet', 'cash'],
        default: 'credit_card'
    },
    
    paymentId: {
        type: String, // Payment gateway transaction ID
        default: null
    },
    
    // Booking status
    status: {
        type: String,
        enum: ['confirmed', 'pending', 'cancelled', 'refunded'],
        default: 'pending'
    },
    
    // Customer details (for easy access without populating user)
    customerInfo: {
        firstName: {
            type: String,
            required: [true, 'Customer first name is required']
        },
        lastName: {
            type: String,
            required: [true, 'Customer last name is required']
        },
        email: {
            type: String,
            required: [true, 'Customer email is required']
        },
        phone: {
            type: String,
            default: null
        }
    },
    
    // Special requests or notes
    specialRequests: {
        type: String,
        maxlength: [500, 'Special requests cannot exceed 500 characters']
    },
    
    // Booking dates
    bookingDate: {
        type: Date,
        default: Date.now
    },
    
    expiresAt: {
        type: Date,
        default: function() {
            // Booking expires 30 minutes from creation if not confirmed
            return new Date(Date.now() + 30 * 60 * 1000);
        }
    },
    
    // Confirmation details
    confirmedAt: {
        type: Date,
        default: null
    },
    
    // QR Code or ticket reference
    ticketReference: {
        type: String,
        default: null
    },
    
    // Cancellation details
    cancelledAt: {
        type: Date,
        default: null
    },
    
    cancellationReason: {
        type: String,
        default: null
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better performance
bookingSchema.index({ user: 1, bookingDate: -1 });
bookingSchema.index({ event: 1, bookingDate: -1 });
bookingSchema.index({ bookingId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Virtual for total tickets count
bookingSchema.virtual('totalTickets').get(function() {
    return this.tickets.reduce((total, ticket) => total + ticket.quantity, 0);
});

// Virtual for full customer name
bookingSchema.virtual('customerName').get(function() {
    return `${this.customerInfo.firstName} ${this.customerInfo.lastName}`;
});

// Pre-save middleware to generate booking ID
bookingSchema.pre('save', function(next) {
    if (!this.bookingId) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        this.bookingId = `BK${timestamp}${random}`;
    }
    next();
});

// Pre-save middleware to calculate totals
bookingSchema.pre('save', function(next) {
    // Calculate subtotals for each ticket tier
    this.tickets.forEach(ticket => {
        ticket.subtotal = ticket.quantity * ticket.pricePerTicket;
    });
    
    // Calculate total amount
    this.totalAmount = this.tickets.reduce((total, ticket) => total + ticket.subtotal, 0);
    
    next();
});

// Instance method to confirm booking
bookingSchema.methods.confirm = function() {
    this.status = 'confirmed';
    this.paymentStatus = 'completed';
    this.confirmedAt = new Date();
    this.ticketReference = `TKT${this.bookingId}${Date.now().toString(36).toUpperCase()}`;
    return this.save();
};

// Instance method to cancel booking
bookingSchema.methods.cancel = function(reason = 'User cancellation') {
    this.status = 'cancelled';
    this.cancelledAt = new Date();
    this.cancellationReason = reason;
    return this.save();
};

// Static method to get user bookings
bookingSchema.statics.getUserBookings = function(userId, options = {}) {
    const {
        status = null,
        limit = 20,
        page = 1,
        sortBy = 'bookingDate',
        sortOrder = -1
    } = options;
    
    let query = { user: userId };
    if (status) {
        query.status = status;
    }
    
    return this.find(query)
        .populate('event', 'title dateTime location.venue location.district category')
        .sort({ [sortBy]: sortOrder })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));
};

// Static method to get event bookings (for admin/organizer)
bookingSchema.statics.getEventBookings = function(eventId, options = {}) {
    const {
        status = null,
        limit = 50,
        page = 1,
        sortBy = 'bookingDate',
        sortOrder = -1
    } = options;
    
    let query = { event: eventId };
    if (status) {
        query.status = status;
    }
    
    return this.find(query)
        .populate('user', 'firstName lastName email')
        .sort({ [sortBy]: sortOrder })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));
};

// Static method to get booking statistics
bookingSchema.statics.getBookingStats = async function(eventId = null) {
    const matchStage = eventId ? { event: mongoose.Types.ObjectId(eventId) } : {};
    
    const stats = await this.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalAmount: { $sum: '$totalAmount' },
                totalTickets: { $sum: { $sum: '$tickets.quantity' } }
            }
        }
    ]);
    
    return stats;
};

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;