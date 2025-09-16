import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

// Define types
interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
}

interface SignupData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    signup: (userData: SignupData) => Promise<void>;
    googleAuth: (credential: string) => Promise<void>;
    logout: () => void;
    loading: boolean;
    isAuthenticated: boolean;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API base URL - adjust this to your backend server URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create a dedicated axios instance for auth
const authApi = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Auth Provider Component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Check if user is authenticated on app load
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            // Set authorization header for our auth API instance
            authApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            // Verify token and get user data
            verifyToken();
        } else {
            setLoading(false);
        }
    }, []);

    const verifyToken = async () => {
        try {
            const response = await authApi.get('/auth/me');
            setUser(response.data.user);
        } catch (error) {
            // Token is invalid, remove it
            localStorage.removeItem('authToken');
            delete authApi.defaults.headers.common['Authorization'];
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, password: string): Promise<void> => {
        try {
            const response = await authApi.post('/auth/login', { email, password });
            const { token, user: userData } = response.data;
            
            // Store token
            localStorage.setItem('authToken', token);
            authApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            setUser(userData);
        } catch (error: any) {
            console.error('Login error:', error.response?.data || error.message);
            let message = 'Login failed. Please try again.';
            
            if (error.response?.data) {
                if (error.response.data.message) {
                    message = error.response.data.message;
                } else if (error.response.data.errors && error.response.data.errors.length > 0) {
                    message = error.response.data.errors.map((err: any) => err.msg).join(', ');
                }
            } else if (error.message) {
                message = error.message;
            }
            
            throw new Error(message);
        }
    };

    const signup = async (userData: SignupData): Promise<void> => {
        try {
            const response = await authApi.post('/auth/signup', userData);
            const { token, user: newUser } = response.data;
            
            // Store token
            localStorage.setItem('authToken', token);
            authApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            setUser(newUser);
        } catch (error: any) {
            console.error('Signup error:', error.response?.data || error.message);
            let message = 'Signup failed. Please try again.';
            
            if (error.response?.data) {
                if (error.response.data.message) {
                    message = error.response.data.message;
                } else if (error.response.data.errors && error.response.data.errors.length > 0) {
                    message = error.response.data.errors.map((err: any) => err.msg).join(', ');
                }
            } else if (error.message) {
                message = error.message;
            }
            
            throw new Error(message);
        }
    };

    const googleAuth = async (credential: string): Promise<void> => {
        try {
            const response = await authApi.post('/auth/google', { credential });
            const { token, user: userData } = response.data;
            
            // Store token
            localStorage.setItem('authToken', token);
            authApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            setUser(userData);
        } catch (error: any) {
            console.error('Google auth error:', error.response?.data || error.message);
            let message = 'Google authentication failed. Please try again.';
            
            if (error.response?.data) {
                if (error.response.data.message) {
                    message = error.response.data.message;
                } else if (error.response.data.errors && error.response.data.errors.length > 0) {
                    message = error.response.data.errors.map((err: any) => err.msg).join(', ');
                }
            } else if (error.message) {
                message = error.message;
            }
            
            throw new Error(message);
        }
    };

    const logout = () => {
        localStorage.removeItem('authToken');
        delete authApi.defaults.headers.common['Authorization'];
        setUser(null);
    };

    const value: AuthContextType = {
        user,
        login,
        signup,
        googleAuth,
        logout,
        loading,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;