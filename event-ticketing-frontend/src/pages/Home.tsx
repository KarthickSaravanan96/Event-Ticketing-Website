import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';
import axios from 'axios';

interface Event {
    id: string;
    title: string;
    date: string;
    description: string;
    price: string;
    location: string;
    district: string;
    category: string;
    featured: boolean;
}

const Home: React.FC = () => {
    const navigate = useNavigate();
    const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchFeaturedEvents = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/events?featured=true&limit=6');
                if (response.data.success) {
                    setFeaturedEvents(response.data.data);
                } else {
                    setError('Failed to load events');
                }
            } catch (err: any) {
                console.error('Error fetching events:', err);
                setError('Unable to connect to the server');
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedEvents();
    }, []);

    const handleViewDetails = (eventId: string | number) => {
        navigate(`/events/${eventId}`);
    };

    return (
        <div className="home">
            <div className="hero-section">
                <h1>Welcome to EventHub</h1>
                <p>Discover amazing events and book tickets for unforgettable experiences!</p>
                <div className="hero-stats">
                    <div className="stat">
                        <span className="stat-number">10K+</span>
                        <span className="stat-label">Events</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number">500K+</span>
                        <span className="stat-label">Happy Customers</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number">50+</span>
                        <span className="stat-label">Cities</span>
                    </div>
                </div>
            </div>
            
            <section className="featured-section">
                <h2>✨ Featured Tamil Nadu Events</h2>
                
                {loading && (
                    <div className="loading">
                        Loading amazing events from Tamil Nadu...
                    </div>
                )}
                
                {error && (
                    <div className="error">
                        {error}
                    </div>
                )}
                
                {!loading && !error && featuredEvents.length === 0 && (
                    <div className="error">
                        No featured events found at the moment.
                    </div>
                )}
                
                {!loading && !error && featuredEvents.length > 0 && (
                    <div className="featured-events">
                        {featuredEvents.map(event => (
                            <EventCard 
                                key={event.id} 
                                event={event} 
                                onViewDetails={() => handleViewDetails(event.id)}
                            />
                        ))}
                    </div>
                )}
                
                {!loading && !error && (
                    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                            🌟 Discover events across Tamil Nadu districts including Chennai, Coimbatore, Madurai, and more!
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default Home;