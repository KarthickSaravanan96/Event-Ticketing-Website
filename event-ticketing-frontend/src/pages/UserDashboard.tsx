import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Booking {
    bookingId: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    totalTickets: number;
    bookingDate: string;
    confirmedAt: string | null;
    ticketReference: string | null;
    event: {
        title: string;
        dateTime: {
            start: string;
            end: string;
        };
        location: {
            venue: string;
            district: string;
        };
        category: string;
    };
    tickets: Array<{
        tierName: string;
        quantity: number;
        pricePerTicket: number;
        subtotal: number;
    }>;
    customerInfo: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
    };
}

const UserDashboard: React.FC = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('bookings');

    useEffect(() => {
        if (user) {
            fetchUserBookings();
        }
    }, [user]);

    const fetchUserBookings = async () => {
        try {
            setLoading(true);
            
            const response = await axios.get('http://localhost:5000/api/bookings', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });

            if (response.data.success) {
                setBookings(response.data.data);
            }

        } catch (err: any) {
            console.error('Error fetching bookings:', err);
            setError(err.response?.data?.message || 'Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId: string) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) {
            return;
        }

        try {
            await axios.post(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
                reason: 'User cancellation'
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });

            // Refresh bookings
            fetchUserBookings();
            alert('Booking cancelled successfully!');

        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to cancel booking');
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'status-confirmed';
            case 'pending': return 'status-pending';
            case 'cancelled': return 'status-cancelled';
            default: return 'status-default';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'confirmed': return '✅';
            case 'pending': return '⏳';
            case 'cancelled': return '❌';
            default: return '❓';
        }
    };

    if (loading) {
        return (
            <div className="user-dashboard">
                <div className="loading">Loading your dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="user-dashboard">
                <div className="error">{error}</div>
            </div>
        );
    }

    return (
        <div className="user-dashboard">
            <div className="dashboard-header">
                <h1>👤 My Dashboard</h1>
                <p>Welcome back, {user?.firstName}! Manage your bookings and profile here.</p>
            </div>

            <div className="dashboard-tabs">
                <button 
                    className={`tab-button ${activeTab === 'bookings' ? 'active' : ''}`}
                    onClick={() => setActiveTab('bookings')}
                >
                    🎫 My Bookings
                </button>
                <button 
                    className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    👤 Profile
                </button>
            </div>

            {activeTab === 'bookings' && (
                <div className="bookings-section">
                    <div className="section-header">
                        <h2>My Event Bookings</h2>
                        <div className="booking-stats">
                            <span className="stat">Total Bookings: {bookings.length}</span>
                            <span className="stat">
                                Total Spent: {formatCurrency(bookings.reduce((sum, booking) => sum + booking.totalAmount, 0))}
                            </span>
                        </div>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🎭</div>
                            <h3>No Bookings Yet</h3>
                            <p>You haven't booked any events yet. Explore our amazing Tamil Nadu events!</p>
                            <a href="/" className="browse-events-btn">Browse Events</a>
                        </div>
                    ) : (
                        <div className="bookings-list">
                            {bookings.map(booking => (
                                <div key={booking.bookingId} className="booking-card">
                                    <div className="booking-header">
                                        <div className="booking-info">
                                            <h3>{booking.event.title}</h3>
                                            <div className="booking-meta">
                                                <span className="booking-id">#{booking.bookingId}</span>
                                                <span className={`status-badge ${getStatusColor(booking.status)}`}>
                                                    {getStatusIcon(booking.status)} {booking.status.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="booking-amount">
                                            <div className="amount">{formatCurrency(booking.totalAmount)}</div>
                                            <div className="tickets">{booking.totalTickets} ticket{booking.totalTickets > 1 ? 's' : ''}</div>
                                        </div>
                                    </div>

                                    <div className="booking-details">
                                        <div className="event-details">
                                            <div className="detail">
                                                <span className="icon">📍</span>
                                                <span>{booking.event.location.venue}, {booking.event.location.district}</span>
                                            </div>
                                            <div className="detail">
                                                <span className="icon">📅</span>
                                                <span>{formatDate(booking.event.dateTime.start)}</span>
                                            </div>
                                            <div className="detail">
                                                <span className="icon">🏷️</span>
                                                <span>{booking.event.category}</span>
                                            </div>
                                            <div className="detail">
                                                <span className="icon">🎫</span>
                                                <span>Booked on {formatDate(booking.bookingDate)}</span>
                                            </div>
                                        </div>

                                        <div className="ticket-breakdown">
                                            <h4>Ticket Details:</h4>
                                            {booking.tickets.map((ticket, index) => (
                                                <div key={index} className="ticket-item">
                                                    <span className="ticket-tier">{ticket.tierName}</span>
                                                    <span className="ticket-quantity">× {ticket.quantity}</span>
                                                    <span className="ticket-price">{formatCurrency(ticket.subtotal)}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {booking.ticketReference && (
                                            <div className="ticket-reference">
                                                <strong>🎟️ Ticket Reference:</strong> {booking.ticketReference}
                                            </div>
                                        )}
                                    </div>

                                    <div className="booking-actions">
                                        {booking.status === 'confirmed' && (
                                            <>
                                                <button className="view-ticket-btn">
                                                    🎟️ View Ticket
                                                </button>
                                                <button 
                                                    className="cancel-btn"
                                                    onClick={() => handleCancelBooking(booking.bookingId)}
                                                >
                                                    ❌ Cancel Booking
                                                </button>
                                            </>
                                        )}
                                        {booking.status === 'pending' && (
                                            <>
                                                <button className="confirm-payment-btn">
                                                    💳 Complete Payment
                                                </button>
                                                <button 
                                                    className="cancel-btn"
                                                    onClick={() => handleCancelBooking(booking.bookingId)}
                                                >
                                                    ❌ Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'profile' && (
                <div className="profile-section">
                    <div className="profile-card">
                        <div className="profile-header">
                            <div className="profile-avatar">
                                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                            </div>
                            <div className="profile-info">
                                <h2>{user?.firstName} {user?.lastName}</h2>
                                <p>{user?.email}</p>
                                <span className="user-role">👤 {user?.role}</span>
                            </div>
                        </div>

                        <div className="profile-stats">
                            <div className="stat-item">
                                <div className="stat-number">{bookings.length}</div>
                                <div className="stat-label">Total Bookings</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">
                                    {bookings.filter(b => b.status === 'confirmed').length}
                                </div>
                                <div className="stat-label">Confirmed</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">
                                    {bookings.reduce((sum, booking) => sum + booking.totalTickets, 0)}
                                </div>
                                <div className="stat-label">Tickets Booked</div>
                            </div>
                        </div>

                        <div className="profile-actions">
                            <button className="edit-profile-btn">
                                ✏️ Edit Profile
                            </button>
                            <button className="change-password-btn">
                                🔒 Change Password
                            </button>
                        </div>
                    </div>

                    <div className="recent-activity">
                        <h3>Recent Activity</h3>
                        {bookings.slice(0, 3).map(booking => (
                            <div key={booking.bookingId} className="activity-item">
                                <div className="activity-icon">🎫</div>
                                <div className="activity-details">
                                    <p><strong>Booked {booking.event.title}</strong></p>
                                    <p className="activity-date">{formatDate(booking.bookingDate)}</p>
                                </div>
                                <div className="activity-status">
                                    <span className={`status-badge ${getStatusColor(booking.status)}`}>
                                        {getStatusIcon(booking.status)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;