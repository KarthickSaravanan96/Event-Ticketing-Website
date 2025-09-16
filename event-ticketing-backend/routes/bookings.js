const express = require('express');
const { auth } = require('../middleware/auth');
const { adminAuth, organizerAuth } = require('../middleware/adminAuth');
const Booking = require('../models/Booking');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   GET api/bookings
// @desc    Get user's bookings
// @access  Private (User)
router.get('/', auth, async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        
        const bookings = await Booking.getUserBookings(req.user.userId, {
            status,
            page: parseInt(page),
            limit: parseInt(limit)
        });

        const totalBookings = await Booking.countDocuments({
            user: req.user.userId,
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
        console.error('Get user bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bookings',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/bookings/:bookingId
// @desc    Get booking details
// @access  Private (User - own bookings, Admin - all bookings)
router.get('/:bookingId', auth, async (req, res) => {
    try {
        let query = { bookingId: req.params.bookingId };
        
        // Users can only see their own bookings
        if (req.user.role === 'user') {
            query.user = req.user.userId;
        }

        const booking = await Booking.findOne(query)
            .populate('event', 'title dateTime location.venue location.district category')
            .populate('user', 'firstName lastName email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({
            success: true,
            data: booking
        });

    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching booking',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   POST api/bookings/:bookingId/confirm
// @desc    Confirm booking payment
// @access  Private (User - own bookings, Admin - all bookings)
router.post('/:bookingId/confirm', [
    auth,
    body('paymentMethod').isIn(['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet', 'cash']).withMessage('Invalid payment method'),
    body('paymentId').optional().isString().withMessage('Payment ID must be a string')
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

        let query = { bookingId: req.params.bookingId };
        
        // Users can only confirm their own bookings
        if (req.user.role === 'user') {
            query.user = req.user.userId;
        }

        const booking = await Booking.findOne(query);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Booking cannot be confirmed in current status'
            });
        }

        // Check if booking has expired
        if (booking.expiresAt < new Date()) {
            booking.status = 'cancelled';
            booking.cancellationReason = 'Booking expired';
            await booking.save();

            return res.status(400).json({
                success: false,
                message: 'Booking has expired'
            });
        }

        // Update payment information
        booking.paymentMethod = req.body.paymentMethod;
        booking.paymentId = req.body.paymentId || null;

        // Confirm booking
        await booking.confirm();

        res.json({
            success: true,
            message: 'Booking confirmed successfully',
            data: {
                bookingId: booking.bookingId,
                ticketReference: booking.ticketReference,
                status: booking.status,
                totalAmount: booking.totalAmount
            }
        });

    } catch (error) {
        console.error('Confirm booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while confirming booking',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   POST api/bookings/:bookingId/cancel
// @desc    Cancel booking
// @access  Private (User - own bookings, Admin - all bookings)
router.post('/:bookingId/cancel', [
    auth,
    body('reason').optional().isString().withMessage('Reason must be a string')
], async (req, res) => {
    try {
        let query = { bookingId: req.params.bookingId };
        
        // Users can only cancel their own bookings
        if (req.user.role === 'user') {
            query.user = req.user.userId;
        }

        const booking = await Booking.findOne(query).populate('event');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }

        // Check if event has already started (can't cancel after event starts)
        if (new Date(booking.event.dateTime.start) < new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel booking for events that have already started'
            });
        }

        // Restore seat availability
        const event = booking.event;
        booking.tickets.forEach(ticket => {
            const tier = event.pricing.tiers.find(t => t.name === ticket.tierName);
            if (tier) {
                tier.availableSeats += ticket.quantity;
            }
        });

        await event.save();

        // Cancel booking
        const reason = req.body.reason || 'User cancellation';
        await booking.cancel(reason);

        res.json({
            success: true,
            message: 'Booking cancelled successfully',
            data: {
                bookingId: booking.bookingId,
                status: booking.status,
                cancelledAt: booking.cancelledAt,
                cancellationReason: booking.cancellationReason
            }
        });

    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while cancelling booking',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/bookings/admin/all
// @desc    Get all bookings (Admin only)
// @access  Private (Admin)
router.get('/admin/all', adminAuth, async (req, res) => {
    try {
        const { 
            status, 
            paymentStatus, 
            page = 1, 
            limit = 50, 
            sortBy = 'bookingDate',
            sortOrder = -1 
        } = req.query;
        
        let query = {};
        if (status) query.status = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        const bookings = await Booking.find(query)
            .populate('event', 'title dateTime location.venue location.district category')
            .populate('user', 'firstName lastName email')
            .sort({ [sortBy]: parseInt(sortOrder) })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const totalBookings = await Booking.countDocuments(query);

        res.json({
            success: true,
            count: bookings.length,
            totalBookings,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalBookings / parseInt(limit)),
            data: bookings
        });

    } catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bookings',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

// @route   GET api/bookings/admin/stats
// @desc    Get booking statistics (Admin only)
// @access  Private (Admin)
router.get('/admin/stats', adminAuth, async (req, res) => {
    try {
        const { period = '30d' } = req.query;
        
        let dateFilter = {};
        const now = new Date();
        
        switch (period) {
            case '7d':
                dateFilter = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
                break;
            case '30d':
                dateFilter = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
                break;
            case '90d':
                dateFilter = { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) };
                break;
            default:
                dateFilter = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
        }

        const stats = await Booking.aggregate([
            {
                $match: {
                    bookingDate: dateFilter
                }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$totalAmount' },
                    totalTickets: { $sum: { $sum: '$tickets.quantity' } }
                }
            }
        ]);

        const totalStats = await Booking.aggregate([
            {
                $group: {
                    _id: null,
                    totalBookings: { $sum: 1 },
                    totalRevenue: { $sum: '$totalAmount' },
                    totalTickets: { $sum: { $sum: '$tickets.quantity' } }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                periodStats: stats,
                totalStats: totalStats[0] || { totalBookings: 0, totalRevenue: 0, totalTickets: 0 },
                period
            }
        });

    } catch (error) {
        console.error('Get booking stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching booking statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
    }
});

module.exports = router;