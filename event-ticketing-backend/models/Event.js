const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Event title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Event description is required'],
        trim: true,
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    category: {
        type: String,
        required: [true, 'Event category is required'],
        enum: ['music', 'sports', 'movies', 'theater', 'comedy', 'festivals', 'workshops', 'cultural', 'religious', 'educational']
    },
    
    // Location Details
    location: {
        district: {
            type: String,
            required: [true, 'District is required'],
            trim: true
        },
        state: {
            type: String,
            default: 'Tamil Nadu',
            trim: true
        },
        venue: {
            type: String,
            required: [true, 'Venue is required'],
            trim: true
        },
        address: {
            type: String,
            required: [true, 'Address is required'],
            trim: true
        },
        coordinates: {
            latitude: { type: Number },
            longitude: { type: Number }
        }
    },
    
    // Event Timing
    dateTime: {
        start: {
            type: Date,
            required: [true, 'Start date and time is required']
        },
        end: {
            type: Date,
            required: [true, 'End date and time is required']
        }
    },
    
    // Pricing and Tickets
    pricing: {
        currency: {
            type: String,
            default: 'INR'
        },
        tiers: [{
            name: {
                type: String,
                required: [true, 'Ticket tier name is required']
            },
            price: {
                type: Number,
                required: [true, 'Ticket price is required'],
                min: [0, 'Price cannot be negative']
            },
            totalSeats: {
                type: Number,
                required: [true, 'Total seats is required'],
                min: [1, 'At least 1 seat is required']
            },
            availableSeats: {
                type: Number
            },
            benefits: [String] // VIP access, free food, etc.
        }]
    },
    
    // Event Details
    organizer: {
        name: {
            type: String,
            required: [true, 'Organizer name is required'],
            trim: true
        },
        contact: {
            email: {
                type: String,
                match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
            },
            phone: String
        }
    },
    
    // Media
    images: [{
        url: String,
        alt: String,
        isPrimary: { type: Boolean, default: false }
    }],
    
    // Event Status
    status: {
        type: String,
        enum: ['draft', 'published', 'cancelled', 'completed', 'soldout'],
        default: 'published'
    },
    
    // Additional Information
    tags: [String],
    ageRestriction: {
        minimum: { type: Number, default: 0 },
        maximum: { type: Number }
    },
    language: {
        type: String,
        default: 'Tamil'
    },
    
    // Booking Statistics
    totalBookings: {
        type: Number,
        default: 0
    },
    totalRevenue: {
        type: Number,
        default: 0
    },
    
    // SEO and Marketing
    slug: {
        type: String,
        unique: true
    },
    featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better query performance
eventSchema.index({ 'location.district': 1 });
eventSchema.index({ 'location.state': 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ 'dateTime.start': 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ featured: -1, 'dateTime.start': 1 });
eventSchema.index({ tags: 1 });

// Virtual for total available seats across all tiers
eventSchema.virtual('totalAvailableSeats').get(function() {
    return this.pricing.tiers.reduce((total, tier) => total + tier.availableSeats, 0);
});

// Virtual for minimum price
eventSchema.virtual('minPrice').get(function() {
    if (this.pricing.tiers.length === 0) return 0;
    return Math.min(...this.pricing.tiers.map(tier => tier.price));
});

// Virtual for maximum price
eventSchema.virtual('maxPrice').get(function() {
    if (this.pricing.tiers.length === 0) return 0;
    return Math.max(...this.pricing.tiers.map(tier => tier.price));
});

// Virtual for formatted location
eventSchema.virtual('fullLocation').get(function() {
    return `${this.location.venue}, ${this.location.district}, ${this.location.state}`;
});

// Pre-save middleware to generate slug
eventSchema.pre('save', function(next) {
    if (!this.slug) {
        const baseSlug = this.title
            .toLowerCase()
            .replace(/[^\w ]+/g, '')
            .replace(/ +/g, '-');
        this.slug = `${baseSlug}-${this.location.district.toLowerCase()}-${Date.now()}`;
    }
    
    // Initialize availableSeats if not set
    this.pricing.tiers.forEach(tier => {
        if (tier.availableSeats === undefined || tier.availableSeats === null) {
            tier.availableSeats = tier.totalSeats;
        }
    });
    
    next();
});

// Static method to get events by district
eventSchema.statics.getByDistrict = function(district) {
    return this.find({ 
        'location.district': { $regex: new RegExp(district, 'i') },
        status: 'published',
        'dateTime.start': { $gte: new Date() }
    }).sort({ 'dateTime.start': 1 });
};

// Static method to get featured events
eventSchema.statics.getFeatured = function() {
    return this.find({ 
        featured: true, 
        status: 'published',
        'dateTime.start': { $gte: new Date() }
    }).sort({ 'dateTime.start': 1 });
};

// Static method to get events by category
eventSchema.statics.getByCategory = function(category) {
    return this.find({ 
        category: category,
        status: 'published',
        'dateTime.start': { $gte: new Date() }
    }).sort({ 'dateTime.start': 1 });
};

// Instance method to book tickets
eventSchema.methods.bookTickets = function(tierName, quantity) {
    const tier = this.pricing.tiers.find(t => t.name === tierName);
    if (!tier) {
        throw new Error('Ticket tier not found');
    }
    
    if (tier.availableSeats < quantity) {
        throw new Error('Not enough seats available');
    }
    
    tier.availableSeats -= quantity;
    this.totalBookings += quantity;
    this.totalRevenue += (tier.price * quantity);
    
    if (this.totalAvailableSeats === 0) {
        this.status = 'soldout';
    }
    
    return this.save();
};

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;