import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Event {
    id: string;
    title: string;
    description: string;
    category: string;
    location: {
        district: string;
        venue: string;
        address: string;
    };
    dateTime: {
        start: string;
        end: string;
    };
    pricing: {
        tiers: Array<{
            name: string;
            price: number;
            totalSeats: number;
            availableSeats: number;
        }>;
    };
    status: string;
    featured: boolean;
    totalBookings: number;
    totalRevenue: number;
}

interface BookingStats {
    periodStats: Array<{
        _id: string;
        count: number;
        totalAmount: number;
        totalTickets: number;
    }>;
    totalStats: {
        totalBookings: number;
        totalRevenue: number;
        totalTickets: number;
    };
}

interface PricingTier {
    name: string;
    price: number;
    totalSeats: number;
}

interface CreateEventForm {
    title: string;
    description: string;
    category: string;
    location: {
        district: string;
        venue: string;
        address: string;
    };
    dateTime: {
        start: string;
        end: string;
    };
    pricing: {
        tiers: PricingTier[];
    };
    organizer: {
        name: string;
        contact: {
            email: string;
            phone: string;
        };
    };
    featured: boolean;
    image?: string;
}

const AdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState<Event[]>([]);
    const [bookingStats, setBookingStats] = useState<BookingStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [createLoading, setCreateLoading] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');
    
    const [formData, setFormData] = useState<CreateEventForm>({
        title: '',
        description: '',
        category: '',
        location: {
            district: '',
            venue: '',
            address: ''
        },
        dateTime: {
            start: '',
            end: ''
        },
        pricing: {
            tiers: [{ name: 'General', price: 0, totalSeats: 100 }]
        },
        organizer: {
            name: '',
            contact: {
                email: '',
                phone: ''
            }
        },
        featured: false,
        image: ''
    });

    useEffect(() => {
        if (user?.role !== 'admin') {
            setError('Access denied. Admin privileges required.');
            setLoading(false);
            return;
        }

        fetchDashboardData();
    }, [user]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            
            // Fetch events
            const eventsResponse = await axios.get('http://localhost:5000/api/events', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                params: {
                    limit: 50
                }
            });

            // Fetch booking statistics
            const statsResponse = await axios.get('http://localhost:5000/api/bookings/admin/stats', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });

            if (eventsResponse.data.success) {
                setEvents(eventsResponse.data.data);
            }

            if (statsResponse.data.success) {
                setBookingStats(statsResponse.data.data);
            }

        } catch (err: any) {
            console.error('Error fetching dashboard data:', err);
            setError(err.response?.data?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteEvent = async (eventId: string) => {
        if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
            return;
        }

        try {
            await axios.delete(`http://localhost:5000/api/events/${eventId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });

            // Refresh events list
            fetchDashboardData();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to delete event');
        }
    };

    const handleFormChange = (field: string, value: any) => {
        if (field.includes('.')) {
            const fieldParts = field.split('.');
            if (fieldParts.length === 2) {
                const [parent, child] = fieldParts;
                setFormData(prev => {
                    const parentObj = prev[parent as keyof CreateEventForm] as any;
                    return {
                        ...prev,
                        [parent]: {
                            ...parentObj,
                            [child]: value
                        }
                    };
                });
            } else if (fieldParts.length === 3) {
                const [grandParent, parent, child] = fieldParts;
                setFormData(prev => {
                    const grandParentObj = prev[grandParent as keyof CreateEventForm] as any;
                    const parentObj = grandParentObj[parent] as any;
                    return {
                        ...prev,
                        [grandParent]: {
                            ...grandParentObj,
                            [parent]: {
                                ...parentObj,
                                [child]: value
                            }
                        }
                    };
                });
            }
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const addPricingTier = () => {
        setFormData(prev => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                tiers: [...prev.pricing.tiers, { name: '', price: 0, totalSeats: 0 }]
            }
        }));
    };

    const removePricingTier = (index: number) => {
        if (formData.pricing.tiers.length <= 1) return;
        setFormData(prev => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                tiers: prev.pricing.tiers.filter((_, i) => i !== index)
            }
        }));
    };

    const updatePricingTier = (index: number, field: keyof PricingTier, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                tiers: prev.pricing.tiers.map((tier, i) => 
                    i === index ? { ...tier, [field]: value } : tier
                )
            }
        }));
    };

    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateLoading(true);
        setCreateError('');
        setCreateSuccess('');

        try {
            // Validate form
            if (!formData.title.trim() || !formData.description.trim() || !formData.category.trim()) {
                throw new Error('Please fill in all required fields');
            }

            if (!formData.location.district || !formData.location.venue) {
                throw new Error('Please provide location details');
            }

            if (!formData.dateTime.start || !formData.dateTime.end) {
                throw new Error('Please provide event date and time');
            }

            if (!formData.organizer.name.trim() || !formData.organizer.contact.email.trim()) {
                throw new Error('Please provide organizer name and contact email');
            }

            if (formData.pricing.tiers.length === 0) {
                throw new Error('Please add at least one pricing tier');
            }

            // Validate pricing tiers
            for (const tier of formData.pricing.tiers) {
                if (!tier.name.trim() || tier.price < 0 || tier.totalSeats <= 0) {
                    throw new Error('Please fill in all pricing tier details correctly');
                }
            }

            const response = await axios.post(
                'http://localhost:5000/api/events', 
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                setCreateSuccess('Event created successfully!');
                // Reset form
                setFormData({
                    title: '',
                    description: '',
                    category: '',
                    location: {
                        district: '',
                        venue: '',
                        address: ''
                    },
                    dateTime: {
                        start: '',
                        end: ''
                    },
                    pricing: {
                        tiers: [{ name: 'General', price: 0, totalSeats: 100 }]
                    },
                    organizer: {
                        name: '',
                        contact: {
                            email: '',
                            phone: ''
                        }
                    },
                    featured: false,
                    image: ''
                });
                
                // Refresh events list
                fetchDashboardData();
                
                // Switch to events tab after 2 seconds
                setTimeout(() => {
                    setActiveTab('events');
                    setCreateSuccess('');
                }, 2000);
            }
        } catch (err: any) {
            console.error('Error creating event:', err);
            setCreateError(err.response?.data?.message || err.message || 'Failed to create event');
        } finally {
            setCreateLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return 'Date TBD';
        
        try {
            return new Date(dateString).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    };

    if (loading) {
        return (
            <div className="admin-dashboard">
                <div className="loading">Loading admin dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-dashboard">
                <div className="error">{error}</div>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            <div className="admin-header">
                <h1>🛡️ Admin Dashboard</h1>
                <p>Welcome back, {user?.firstName}! Manage events and monitor your platform.</p>
            </div>

            <div className="admin-tabs">
                <button 
                    className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    📊 Overview
                </button>
                <button 
                    className={`tab-button ${activeTab === 'events' ? 'active' : ''}`}
                    onClick={() => setActiveTab('events')}
                >
                    🎭 Events
                </button>
                <button 
                    className={`tab-button ${activeTab === 'create' ? 'active' : ''}`}
                    onClick={() => setActiveTab('create')}
                >
                    ➕ Create Event
                </button>
            </div>

            {activeTab === 'overview' && (
                <div className="overview-section">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">🎫</div>
                            <div className="stat-info">
                                <h3>Total Bookings</h3>
                                <p className="stat-number">{bookingStats?.totalStats.totalBookings || 0}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">💰</div>
                            <div className="stat-info">
                                <h3>Total Revenue</h3>
                                <p className="stat-number">{formatCurrency(bookingStats?.totalStats.totalRevenue || 0)}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">🎭</div>
                            <div className="stat-info">
                                <h3>Total Events</h3>
                                <p className="stat-number">{events.length}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">🎟️</div>
                            <div className="stat-info">
                                <h3>Tickets Sold</h3>
                                <p className="stat-number">{bookingStats?.totalStats.totalTickets || 0}</p>
                            </div>
                        </div>
                    </div>

                    <div className="recent-activity">
                        <h2>Recent Events</h2>
                        <div className="events-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Event</th>
                                        <th>District</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Bookings</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.slice(0, 5).map(event => (
                                        <tr key={event.id}>
                                            <td>
                                                <div className="event-info">
                                                    <strong>{event.title}</strong>
                                                    {event.featured && <span className="featured-badge">⭐ Featured</span>}
                                                </div>
                                            </td>
                                            <td>{event.location?.district || 'N/A'}</td>
                                            <td>{formatDate(event.dateTime?.start)}</td>
                                            <td>
                                                <span className={`status-badge status-${event.status}`}>
                                                    {event.status}
                                                </span>
                                            </td>
                                            <td>{event.totalBookings}</td>
                                            <td>{formatCurrency(event.totalRevenue)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'events' && (
                <div className="events-section">
                    <div className="section-header">
                        <h2>All Events</h2>
                        <button 
                            className="create-button"
                            onClick={() => setActiveTab('create')}
                        >
                            ➕ Create New Event
                        </button>
                    </div>

                    <div className="events-grid">
                        {events.map(event => (
                            <div key={event.id} className="admin-event-card">
                                <div className="event-header">
                                    <h3>{event.title}</h3>
                                    <div className="event-actions">
                                        <button className="edit-button" title="Edit Event">
                                            ✏️
                                        </button>
                                        <button 
                                            className="delete-button" 
                                            onClick={() => handleDeleteEvent(event.id)}
                                            title="Delete Event"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                                <div className="event-details">
                                    <p><strong>📍 Location:</strong> {event.location?.venue || 'TBD'}, {event.location?.district || 'TBD'}</p>
                                    <p><strong>📅 Date:</strong> {formatDate(event.dateTime?.start)}</p>
                                    <p><strong>🎫 Available Seats:</strong> {
                                        event.pricing?.tiers?.reduce((total, tier) => total + (tier.availableSeats || 0), 0) || 0
                                    } / {
                                        event.pricing?.tiers?.reduce((total, tier) => total + (tier.totalSeats || 0), 0) || 0
                                    }</p>
                                    <p><strong>💰 Revenue:</strong> {formatCurrency(event.totalRevenue)}</p>
                                    <p><strong>📊 Status:</strong> 
                                        <span className={`status-badge status-${event.status}`}>
                                            {event.status}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'create' && (
                <div className="create-section">
                    <div className="section-header">
                        <h2>➕ Create New Event</h2>
                        <p>Fill in the details below to create a new event</p>
                    </div>

                    {createError && (
                        <div className="alert alert-error">
                            ❌ {createError}
                        </div>
                    )}

                    {createSuccess && (
                        <div className="alert alert-success">
                            ✅ {createSuccess}
                        </div>
                    )}

                    <form onSubmit={handleCreateEvent} className="create-event-form">
                        {/* Basic Information */}
                        <div className="form-section">
                            <h3>📝 Basic Information</h3>
                            <div className="form-group">
                                <label htmlFor="title">Event Title *</label>
                                <input
                                    type="text"
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => handleFormChange('title', e.target.value)}
                                    placeholder="Enter event title"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">Description *</label>
                                <textarea
                                    id="description"
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => handleFormChange('description', e.target.value)}
                                    placeholder="Describe your event..."
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="category">Category *</label>
                                    <select
                                        id="category"
                                        value={formData.category}
                                        onChange={(e) => handleFormChange('category', e.target.value)}
                                        required
                                    >
                                        <option value="">Select category</option>
                                        <option value="music">Music</option>
                                        <option value="sports">Sports</option>
                                        <option value="movies">Movies</option>
                                        <option value="theater">Theater</option>
                                        <option value="comedy">Comedy</option>
                                        <option value="festivals">Festivals</option>
                                        <option value="workshops">Workshops</option>
                                        <option value="cultural">Cultural</option>
                                        <option value="religious">Religious</option>
                                        <option value="educational">Educational</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="image">Image URL</label>
                                    <input
                                        type="url"
                                        id="image"
                                        value={formData.image || ''}
                                        onChange={(e) => handleFormChange('image', e.target.value)}
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="checkbox-group">
                                    <input
                                        type="checkbox"
                                        checked={formData.featured}
                                        onChange={(e) => handleFormChange('featured', e.target.checked)}
                                    />
                                    <span>⭐ Mark as Featured Event</span>
                                </label>
                            </div>
                        </div>

                        {/* Location Details */}
                        <div className="form-section">
                            <h3>📍 Location Details</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="district">District *</label>
                                    <select
                                        id="district"
                                        value={formData.location.district}
                                        onChange={(e) => handleFormChange('location.district', e.target.value)}
                                        required
                                    >
                                        <option value="">Select district</option>
                                        <option value="Ariyalur">Ariyalur</option>
                                        <option value="Chengalpattu">Chengalpattu</option>
                                        <option value="Chennai">Chennai</option>
                                        <option value="Coimbatore">Coimbatore</option>
                                        <option value="Cuddalore">Cuddalore</option>
                                        <option value="Dharmapuri">Dharmapuri</option>
                                        <option value="Dindigul">Dindigul</option>
                                        <option value="Erode">Erode</option>
                                        <option value="Kallakurichi">Kallakurichi</option>
                                        <option value="Kanchipuram">Kanchipuram</option>
                                        <option value="Kanyakumari">Kanyakumari</option>
                                        <option value="Karur">Karur</option>
                                        <option value="Krishnagiri">Krishnagiri</option>
                                        <option value="Madurai">Madurai</option>
                                        <option value="Mayiladuthurai">Mayiladuthurai</option>
                                        <option value="Nagapattinam">Nagapattinam</option>
                                        <option value="Namakkal">Namakkal</option>
                                        <option value="Nilgiris">Nilgiris</option>
                                        <option value="Perambalur">Perambalur</option>
                                        <option value="Pudukkottai">Pudukkottai</option>
                                        <option value="Ramanathapuram">Ramanathapuram</option>
                                        <option value="Ranipet">Ranipet</option>
                                        <option value="Salem">Salem</option>
                                        <option value="Sivaganga">Sivaganga</option>
                                        <option value="Tenkasi">Tenkasi</option>
                                        <option value="Thanjavur">Thanjavur</option>
                                        <option value="Theni">Theni</option>
                                        <option value="Thoothukudi">Thoothukudi</option>
                                        <option value="Tiruchirappalli">Tiruchirappalli</option>
                                        <option value="Tirunelveli">Tirunelveli</option>
                                        <option value="Tirupathur">Tirupathur</option>
                                        <option value="Tiruppur">Tiruppur</option>
                                        <option value="Tiruvallur">Tiruvallur</option>
                                        <option value="Tiruvannamalai">Tiruvannamalai</option>
                                        <option value="Tiruvarur">Tiruvarur</option>
                                        <option value="Vellore">Vellore</option>
                                        <option value="Viluppuram">Viluppuram</option>
                                        <option value="Virudhunagar">Virudhunagar</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="venue">Venue Name *</label>
                                    <input
                                        type="text"
                                        id="venue"
                                        value={formData.location.venue}
                                        onChange={(e) => handleFormChange('location.venue', e.target.value)}
                                        placeholder="Enter venue name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="address">Address</label>
                                <input
                                    type="text"
                                    id="address"
                                    value={formData.location.address}
                                    onChange={(e) => handleFormChange('location.address', e.target.value)}
                                    placeholder="Enter complete address"
                                />
                            </div>
                        </div>

                        {/* Organizer Information */}
                        <div className="form-section">
                            <h3>👤 Organizer Information</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="organizerName">Organizer Name *</label>
                                    <input
                                        type="text"
                                        id="organizerName"
                                        value={formData.organizer.name}
                                        onChange={(e) => handleFormChange('organizer.name', e.target.value)}
                                        placeholder="Enter organizer name"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="organizerEmail">Contact Email *</label>
                                    <input
                                        type="email"
                                        id="organizerEmail"
                                        value={formData.organizer.contact.email}
                                        onChange={(e) => handleFormChange('organizer.contact.email', e.target.value)}
                                        placeholder="Enter contact email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="organizerPhone">Contact Phone</label>
                                <input
                                    type="tel"
                                    id="organizerPhone"
                                    value={formData.organizer.contact.phone}
                                    onChange={(e) => handleFormChange('organizer.contact.phone', e.target.value)}
                                    placeholder="Enter contact phone number"
                                />
                            </div>
                        </div>

                        {/* Date and Time */}
                        <div className="form-section">
                            <h3>📅 Date & Time</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="startDateTime">Start Date & Time *</label>
                                    <input
                                        type="datetime-local"
                                        id="startDateTime"
                                        value={formData.dateTime.start}
                                        onChange={(e) => handleFormChange('dateTime.start', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="endDateTime">End Date & Time *</label>
                                    <input
                                        type="datetime-local"
                                        id="endDateTime"
                                        value={formData.dateTime.end}
                                        onChange={(e) => handleFormChange('dateTime.end', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Pricing Tiers */}
                        <div className="form-section">
                            <div className="section-header-inline">
                                <h3>🎫 Pricing Tiers</h3>
                                <button 
                                    type="button" 
                                    className="add-tier-button"
                                    onClick={addPricingTier}
                                >
                                    ➕ Add Tier
                                </button>
                            </div>

                            {formData.pricing.tiers.map((tier, index) => (
                                <div key={index} className="pricing-tier">
                                    <div className="tier-header">
                                        <h4>Tier {index + 1}</h4>
                                        {formData.pricing.tiers.length > 1 && (
                                            <button 
                                                type="button"
                                                className="remove-tier-button"
                                                onClick={() => removePricingTier(index)}
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label htmlFor={`tierName${index}`}>Tier Name *</label>
                                            <input
                                                type="text"
                                                id={`tierName${index}`}
                                                value={tier.name}
                                                onChange={(e) => updatePricingTier(index, 'name', e.target.value)}
                                                placeholder="e.g., General, VIP, Premium"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor={`tierPrice${index}`}>Price (₹) *</label>
                                            <input
                                                type="number"
                                                id={`tierPrice${index}`}
                                                min="0"
                                                step="0.01"
                                                value={tier.price}
                                                onChange={(e) => updatePricingTier(index, 'price', parseFloat(e.target.value) || 0)}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor={`tierSeats${index}`}>Total Seats *</label>
                                            <input
                                                type="number"
                                                id={`tierSeats${index}`}
                                                min="1"
                                                value={tier.totalSeats}
                                                onChange={(e) => updatePricingTier(index, 'totalSeats', parseInt(e.target.value) || 0)}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Submit Button */}
                        <div className="form-actions">
                            <button 
                                type="button" 
                                className="cancel-button"
                                onClick={() => setActiveTab('events')}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="submit-button"
                                disabled={createLoading}
                            >
                                {createLoading ? '⏳ Creating...' : '✅ Create Event'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;