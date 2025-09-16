import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchEventDetails, Event } from '../utils/api';
import TicketModal from '../components/TicketModal';
import './EventDetails.css';

const EventDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const navigate = useNavigate();
    
    if (!id) {
        navigate('/');
        return null;
    }

    useEffect(() => {
        const getEventDetails = async () => {
            try {
                const data = await fetchEventDetails(id as string);
                if (data) {
                    setEvent(data);
                } else {
                    throw new Error('Event not found');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An unknown error occurred');
            } finally {
                setLoading(false);
            }
        };

        getEventDetails();
    }, [id]);

    if (loading) return <div className="loading">Loading event details...</div>;
    if (error) return <div className="error">Error: {error}</div>;
    if (!event) return <div className="error">Event not found</div>;

    return (
        <div className="event-details">
            <h1>{event.title}</h1>
            <p>{event.description}</p>
            <p>Date: {event.date}</p>
            <p>Location: {event.location}</p>
            <button 
                className="purchase-button"
                onClick={() => setIsModalOpen(true)}
            >
                Purchase Tickets
            </button>
            
            <TicketModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                event={event}
            />
        </div>
    );
};

export default EventDetails;