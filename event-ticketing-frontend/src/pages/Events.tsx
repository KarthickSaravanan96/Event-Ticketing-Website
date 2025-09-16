import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';
import { fetchEvents, Event } from '../utils/api';

const Events: React.FC = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const getEvents = async () => {
            try {
                setLoading(true);
                const eventData = await fetchEvents();
                setEvents(eventData);
                setError(null);
            } catch (err) {
                console.error('Failed to fetch events:', err);
                setError('Failed to load events. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        getEvents();
    }, []);

    const handleViewDetails = (eventId: string | number) => {
        navigate(`/events/${eventId}`);
    };

    if (loading) {
        return <div className="loading">Loading events...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    return (
        <div className="events-page">
            <h1>Upcoming Events</h1>
            <div className="events-list">
                {events.length > 0 ? (
                    events.map(event => (
                        <EventCard 
                            key={event.id} 
                            event={event} 
                            onViewDetails={() => handleViewDetails(event.id)}
                        />
                    ))
                ) : (
                    <p>No upcoming events found.</p>
                )}
            </div>
        </div>
    );
};

export default Events;