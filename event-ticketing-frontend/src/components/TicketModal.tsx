import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Event } from '../utils/api';

interface TicketModalProps {
    isOpen: boolean;
    onClose: () => void;
    event: Event;
}

const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, event }) => {
    const [ticketCount, setTicketCount] = useState<number>(1);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Logic to handle ticket purchase
        console.log(`Purchasing ${ticketCount} tickets for ${event.title}`);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal">
            <div className="modal-content">
                <span className="close" onClick={onClose}>&times;</span>
                <h2>Purchase Tickets for {event.title}</h2>
                <form onSubmit={handleSubmit}>
                    <label>
                        Number of Tickets:
                        <input
                            type="number"
                            value={ticketCount}
                            min="1"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setTicketCount(parseInt(e.target.value) || 1)}
                        />
                    </label>
                    <button type="submit">Buy Tickets</button>
                </form>
            </div>
        </div>
    );
};

export default TicketModal;