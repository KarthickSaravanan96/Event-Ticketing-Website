import React from 'react';

interface Event {
    id: string | number;
    title: string;
    date: string;
    description?: string;
    price?: string;
    category?: string;
    location?: string;
    district?: string;
    featured?: boolean;
    language?: string;
    // Add other event properties as needed
}

interface EventCardProps {
    event: Event;
    onViewDetails?: () => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onViewDetails }) => {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getCategoryIcon = (event: Event) => {
        const title = event.title.toLowerCase();
        const category = event.category?.toLowerCase() || '';
        
        // Music events
        if (category === 'music' || title.includes('music') || title.includes('concert') || title.includes('carnatic')) return '🎵';
        // Movie events
        if (category === 'movies' || title.includes('movie') || title.includes('film') || title.includes('cinema')) return '🎦';
        // Sports events
        if (category === 'sports' || title.includes('cricket') || title.includes('sport') || title.includes('marathon') || title.includes('run')) return '🏆';
        // Theater events
        if (category === 'theater' || title.includes('theater') || title.includes('drama') || title.includes('play')) return '🎭';
        // Cultural events
        if (category === 'cultural' || title.includes('cultural') || title.includes('heritage') || title.includes('fort') || title.includes('book')) return '🏛️';
        // Religious events
        if (category === 'religious' || title.includes('temple') || title.includes('festival') || title.includes('meenakshi')) return '🙏';
        // Food events
        if (title.includes('food') || title.includes('festival')) return '🍛';
        // Educational/Tech events
        if (category === 'educational' || title.includes('expo') || title.includes('innovation') || title.includes('tech')) return '🎓';
        // Fashion events
        if (title.includes('fashion') || title.includes('garment')) return '👗';
        // Default festival icon
        return '🎉';
    };

    return (
        <div className="event-card">
            <div className="event-card-header">
                <span className="event-category-icon">{getCategoryIcon(event)}</span>
                <h3>{event.title}</h3>
                {event.featured && (
                    <span style={{ 
                        background: 'linear-gradient(135deg, #ff6b6b, #feca57)',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontSize: '0.7rem',
                        fontWeight: '600',
                        marginLeft: 'auto'
                    }}>
                        FEATURED
                    </span>
                )}
            </div>
            <div className="event-details">
                <p className="event-date">
                    <span className="icon">📅</span>
                    {formatDate(event.date)}
                </p>
                {event.district && (
                    <p className="event-location">
                        <span className="icon">🇹🇳</span>
                        {event.district}, Tamil Nadu
                    </p>
                )}
                {event.location && !event.district && (
                    <p className="event-location">
                        <span className="icon">📍</span>
                        {event.location}
                    </p>
                )}
                {event.price && (
                    <p className="event-price">
                        <span className="icon">💰</span>
                        From {event.price}
                    </p>
                )}
                {event.description && (
                    <p className="event-description">{event.description}</p>
                )}
            </div>
            {onViewDetails && (
                <button className="event-button" onClick={onViewDetails}>
                    View Details & Book
                </button>
            )}
        </div>
    );
};

export default EventCard;