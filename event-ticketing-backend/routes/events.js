const express = require('express');
const { auth, optionalAuth } = require('../middleware/auth');
const { adminAuth, organizerAuth } = require('../middleware/adminAuth');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Tamil Nadu districts for validation
const TAMIL_NADU_DISTRICTS = [
    'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
    'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur',
    'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal',
    'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet',
    'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi',
    'Tiruchirappalli', 'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvallur',
    'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'
];

// @route   GET api/events
// @desc    Get all events with filtering options
// @access  Public (with optional auth for personalization)
router.get('/', optionalAuth, async (req, res) => {
    try {
        const {
            district,
            category,
            featured,
            limit = 20,
            page = 1,
            sortBy = 'dateTime.start',
            sortOrder = 1
        } = req.query;

        // Build query
        let query = {
            status: 'published',
            'dateTime.start': { $gte: new Date() }
        };

        // Add filters
        if (district) {
            query['location.district'] = { $regex: new RegExp(district, 'i') };
        }

        if (category) {
            query.category = category;
        }

        if (featured === 'true') {
            query.featured = true;
        }

        // Execute query with pagination
        const events = await Event.find(query)
            .sort({ [sortBy]: parseInt(sortOrder) })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate('organizer.name');

        const totalEvents = await Event.countDocuments(query);

        // Transform data for frontend compatibility
        const transformedEvents = events.map(event => ({
            id: event._id,
            title: event.title,
            description: event.description,
            category: event.category,
            date: event.dateTime.start,
            endDate: event.dateTime.end,
            price: `₹${event.minPrice}`,
            maxPrice: event.maxPrice,
            location: event.fullLocation,
            district: event.location.district,
            venue: event.location.venue,
            organizer: event.organizer.name,
            availableSeats: event.totalAvailableSeats,
            featured: event.featured,
            tags: event.tags,
            language: event.language,
            image: event.images.find(img => img.isPrimary)?.url || null
        }));

        res.json({
            success: true,
            count: transformedEvents.length,
            totalEvents,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalEvents / parseInt(limit)),
            data: transformedEvents
        });

    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching events',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/events/districts
// @desc    Get all Tamil Nadu districts with event counts
// @access  Public
router.get('/districts', async (req, res) => {
    try {
        // Get event counts by district
        const districtCounts = await Event.aggregate([
            {
                $match: {
                    status: 'published',
                    'dateTime.start': { $gte: new Date() }
                }
            },
            {
                $group: {
                    _id: '$location.district',
                    count: { $sum: 1 },
                    upcomingEvents: { $push: '$title' }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Combine with all districts
        const districtsWithCounts = TAMIL_NADU_DISTRICTS.map(district => {
            const found = districtCounts.find(dc => dc._id === district);
            return {
                name: district,
                eventCount: found ? found.count : 0,
                upcomingEvents: found ? found.upcomingEvents.slice(0, 3) : []
            };
        });

        res.json({
            success: true,
            data: districtsWithCounts
        });

    } catch (error) {
        console.error('Get districts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching districts',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/events/featured
// @desc    Get featured events
// @access  Public
router.get('/featured', async (req, res) => {
    try {
        const featuredEvents = await Event.getFeatured().limit(6);
        
        const transformedEvents = featuredEvents.map(event => ({
            id: event._id,
            title: event.title,
            description: event.description,
            category: event.category,
            date: event.dateTime.start,
            price: `₹${event.minPrice}`,
            location: event.fullLocation,
            district: event.location.district,
            image: event.images.find(img => img.isPrimary)?.url || null
        }));

        res.json({
            success: true,
            count: transformedEvents.length,
            data: transformedEvents
        });

    } catch (error) {
        console.error('Get featured events error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching featured events',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/events/:id
// @desc    Get single event
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const eventId = req.params.id;
        
        // Mock single event data
        const mockEvent = {
            id: parseInt(eventId),
            title: 'Summer Music Festival 2024',
            date: '2024-07-15',
            description: 'Join us for an incredible night of music featuring top artists from around the world. This festival will showcase both established and emerging artists across multiple genres.',
            price: '$89',
            location: 'Central Park, New York',
            category: 'music',
            image: null,
            duration: '8 hours',
            availableTickets: 500,
            organizer: 'EventHub Productions',
            tags: ['music', 'festival', 'outdoor', 'family-friendly']
        };

        if (!eventId || isNaN(eventId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event ID'
            });
        }

        res.json({
            success: true,
            data: mockEvent
        });

    } catch (error) {
        console.error('Get event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching event',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   POST api/events/:id/book
// @desc    Book tickets for an event
// @access  Private
router.post('/:id/book', auth, async (req, res) => {
    try {
        const eventId = req.params.id;
        const { ticketQuantity = 1 } = req.body;

        if (!eventId || isNaN(eventId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event ID'
            });
        }

        if (ticketQuantity < 1 || ticketQuantity > 10) {
            return res.status(400).json({
                success: false,
                message: 'Ticket quantity must be between 1 and 10'
            });
        }

        // Mock booking response
        const booking = {
            bookingId: `BK${Date.now()}`,
            eventId: parseInt(eventId),
            userId: req.user.userId,
            ticketQuantity,
            totalAmount: ticketQuantity * 89, // Mock price
            bookingDate: new Date().toISOString(),
            status: 'confirmed'
        };

        res.status(201).json({
            success: true,
            message: 'Booking confirmed successfully',
            data: booking
        });

    } catch (error) {
        console.error('Book event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while booking event',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   POST api/events
// @desc    Create new event (Admin/Organizer only)
// @access  Private (Admin/Organizer)
router.post('/', [
    organizerAuth,
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').isIn(['music', 'sports', 'movies', 'theater', 'comedy', 'festivals', 'workshops', 'cultural', 'religious', 'educational']).withMessage('Invalid category'),
    body('location.district').trim().notEmpty().withMessage('District is required'),
    body('location.venue').trim().notEmpty().withMessage('Venue is required'),
    body('location.address').trim().notEmpty().withMessage('Address is required'),
    body('dateTime.start').isISO8601().withMessage('Valid start date is required'),
    body('dateTime.end').isISO8601().withMessage('Valid end date is required'),
    body('pricing.tiers').isArray({ min: 1 }).withMessage('At least one pricing tier is required'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        // Create new event with organizer information
        const eventData = {
            ...req.body,
            organizer: {
                ...req.body.organizer,
                createdBy: req.user.userId
            }
        };

        const event = new Event(eventData);
        await event.save();

        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            data: event
        });

    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating event',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   PUT api/events/:id
// @desc    Update event (Admin/Organizer only)
// @access  Private (Admin/Organizer)
router.put('/:id', [
    organizerAuth,
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('category').optional().isIn(['music', 'sports', 'movies', 'theater', 'comedy', 'festivals', 'workshops', 'cultural', 'religious', 'educational']).withMessage('Invalid category'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Update event
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                event[key] = req.body[key];
            }
        });

        await event.save();

        res.json({
            success: true,
            message: 'Event updated successfully',
            data: event
        });

    } catch (error) {
        console.error('Update event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating event',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   DELETE api/events/:id
// @desc    Delete event (Admin only)
// @access  Private (Admin)
router.delete('/:id', adminAuth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Check if there are any confirmed bookings
        const confirmedBookings = await Booking.countDocuments({
            event: req.params.id,
            status: 'confirmed'
        });

        if (confirmedBookings > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete event with confirmed bookings. Cancel the event instead.'
            });
        }

        await Event.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Event deleted successfully'
        });

    } catch (error) {
        console.error('Delete event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting event',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   POST api/events/:id/book
// @desc    Book tickets for an event (Users only)
// @access  Private (User)
router.post('/:id/book', [
    auth,
    body('tickets').isArray({ min: 1 }).withMessage('At least one ticket type must be selected'),
    body('tickets.*.tierName').notEmpty().withMessage('Ticket tier name is required'),
    body('tickets.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Check if event is available for booking
        if (event.status !== 'published') {
            return res.status(400).json({
                success: false,
                message: 'Event is not available for booking'
            });
        }

        // Check if event date has passed
        if (new Date(event.dateTime.start) < new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot book tickets for past events'
            });
        }

        const { tickets } = req.body;
        const bookingTickets = [];

        // Validate and prepare ticket information
        for (const ticket of tickets) {
            const tier = event.pricing.tiers.find(t => t.name === ticket.tierName);
            if (!tier) {
                return res.status(400).json({
                    success: false,
                    message: `Ticket tier '${ticket.tierName}' not found`
                });
            }

            if (tier.availableSeats < ticket.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Only ${tier.availableSeats} seats available for ${ticket.tierName}`
                });
            }

            bookingTickets.push({
                tierName: ticket.tierName,
                quantity: ticket.quantity,
                pricePerTicket: tier.price,
                subtotal: ticket.quantity * tier.price
            });

            // Temporarily reduce available seats
            tier.availableSeats -= ticket.quantity;
        }

        // Get user information
        const User = require('../models/User');
        const user = await User.findById(req.user.userId);

        // Create booking
        const booking = new Booking({
            user: req.user.userId,
            event: req.params.id,
            tickets: bookingTickets,
            customerInfo: {
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phoneNumber || null
            },
            specialRequests: req.body.specialRequests || null
        });

        await booking.save();
        await event.save(); // Save updated seat availability

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: {
                bookingId: booking.bookingId,
                totalAmount: booking.totalAmount,
                totalTickets: booking.totalTickets,
                expiresAt: booking.expiresAt,
                status: booking.status
            }
        });

    } catch (error) {
        console.error('Book event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while booking event',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/events/:id/bookings
// @desc    Get bookings for an event (Admin/Organizer only)
// @access  Private (Admin/Organizer)
router.get('/:id/bookings', organizerAuth, async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        
        const bookings = await Booking.getEventBookings(req.params.id, {
            status,
            page: parseInt(page),
            limit: parseInt(limit)
        });

        const totalBookings = await Booking.countDocuments({
            event: req.params.id,
            ...(status && { status })
        });

        res.json({
            success: true,
            count: bookings.length,
            totalBookings,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalBookings / parseInt(limit)),
            data: bookings
        });

    } catch (error) {
        console.error('Get event bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bookings',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/events/:id/stats
// @desc    Get event statistics (Admin/Organizer only)
// @access  Private (Admin/Organizer)
router.get('/:id/stats', organizerAuth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        const bookingStats = await Booking.getBookingStats(req.params.id);
        
        const stats = {
            eventInfo: {
                title: event.title,
                totalSeats: event.pricing.tiers.reduce((total, tier) => total + tier.totalSeats, 0),
                availableSeats: event.pricing.tiers.reduce((total, tier) => total + tier.availableSeats, 0),
                soldSeats: event.pricing.tiers.reduce((total, tier) => total + (tier.totalSeats - tier.availableSeats), 0)
            },
            bookingStats,
            revenue: {
                totalRevenue: event.totalRevenue,
                totalBookings: event.totalBookings
            }
        };

        res.json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error('Get event stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching event statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

module.exports = router;
