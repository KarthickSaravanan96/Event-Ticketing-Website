import axios from 'axios';

export interface Event {
    id: string | number;
    title: string;
    date: string;
    description?: string;
    location?: string;
    price?: string;
    category?: string;
    image?: string;
    duration?: string;
    availableTickets?: number;
    organizer?: string;
    tags?: string[];
}

// API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Configure axios defaults
axios.defaults.baseURL = API_BASE_URL;

// Add request interceptor to include auth token
axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor to handle errors globally
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('authToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// API Functions
export const fetchEvents = async (): Promise<Event[]> => {
    try {
        const response = await axios.get('/events');
        return response.data.data || [];
    } catch (error) {
        console.error('Error fetching events:', error);
        throw new Error('Failed to fetch events');
    }
};

export const fetchEventDetails = async (eventId: string | number): Promise<Event | undefined> => {
    try {
        const response = await axios.get(`/events/${eventId}`);
        return response.data.data;
    } catch (error) {
        console.error('Error fetching event details:', error);
        throw new Error('Failed to fetch event details');
    }
};

export const bookEvent = async (eventId: string | number, ticketQuantity: number = 1) => {
    try {
        const response = await axios.post(`/events/${eventId}/book`, {
            ticketQuantity
        });
        return response.data;
    } catch (error) {
        console.error('Error booking event:', error);
        throw new Error('Failed to book event');
    }
};

// Health check function
export const checkAPIHealth = async () => {
    try {
        const response = await axios.get('/health');
        return response.data;
    } catch (error) {
        console.error('API health check failed:', error);
        return { message: 'API is not available', error: true };
    }
};
