import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleOAuthButton from '../components/GoogleOAuthButton';
import SignupDebug from '../components/SignupDebug';

const Signup: React.FC = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validation
        if (formData.firstName.trim().length < 2 || formData.firstName.trim().length > 50) {
            setError('First name must be between 2 and 50 characters');
            setLoading(false);
            return;
        }

        if (formData.lastName.trim().length < 2 || formData.lastName.trim().length > 50) {
            setError('Last name must be between 2 and 50 characters');
            setLoading(false);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            setLoading(false);
            return;
        }

        // Check password strength
        const hasLowercase = /[a-z]/.test(formData.password);
        const hasUppercase = /[A-Z]/.test(formData.password);
        const hasNumber = /\d/.test(formData.password);
        
        if (!hasLowercase || !hasUppercase || !hasNumber) {
            setError('Password must contain at least one uppercase letter, one lowercase letter, and one number');
            setLoading(false);
            return;
        }

        try {
            const signupData = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            };
            
            console.log('Attempting signup with data:', {
                ...signupData,
                password: '[REDACTED]'
            });
            
            await signup(signupData);
            navigate('/');
        } catch (err: any) {
            console.error('Signup error:', err);
            setError(err.message || 'Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <SignupDebug />
            <div className="auth-card">
                <div className="auth-header">
                    <h1>🎫 Join EventHub</h1>
                    <p>Create your account to start booking amazing events</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <GoogleOAuthButton 
                    mode="signup" 
                    onError={setError} 
                    disabled={loading}
                />
                
                <div className="divider" style={{
                    display: 'flex',
                    alignItems: 'center',
                    margin: '1.5rem 0',
                    color: '#718096'
                }}>
                    <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
                    <span style={{ padding: '0 1rem', fontSize: '0.9rem' }}>Or sign up with email</span>
                    <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="firstName">👤 First Name</label>
                            <input
                                type="text"
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                minLength={2}
                                maxLength={50}
                                placeholder="Your first name"
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="lastName">👤 Last Name</label>
                            <input
                                type="text"
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                                minLength={2}
                                maxLength={50}
                                placeholder="Your last name"
                                className="form-input"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">📧 Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="Enter your email"
                            className="form-input"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">🔒 Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                            placeholder="Password (6+ chars, include A-Z, a-z, 0-9)"
                            className="form-input"
                        />
                        <small style={{ color: '#718096', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                            Password must be at least 6 characters and include uppercase, lowercase, and numbers
                        </small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">🔒 Confirm Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            placeholder="Confirm your password"
                            className="form-input"
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Already have an account?{' '}
                        <Link to="/login" className="auth-link">
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;