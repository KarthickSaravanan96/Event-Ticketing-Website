import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
    const { user, logout, isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <nav className="navbar">
                <div className="navbar-container">
                    <div className="navbar-brand">
                        <h1>🎫 EventHub</h1>
                    </div>
                </div>
            </nav>
        );
    }

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <div className="navbar-brand">
                    <h1>🎫 EventHub</h1>
                </div>
                <div className="navbar-menu">
                    <ul className="navbar-links">
                        <li>
                            <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
                                🏠 Home
                            </NavLink>
                            <NavLink to="/events" className={({ isActive }) => isActive ? 'active' : ''}>
                                🎉 Events
                            </NavLink>
                            {isAuthenticated && (
                                <>
                                    {user?.role === 'admin' ? (
                                        <NavLink to="/admin" className={({ isActive }) => isActive ? 'active' : ''}>
                                            🛡️ Admin
                                        </NavLink>
                                    ) : (
                                        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
                                            👤 Dashboard
                                        </NavLink>
                                    )}
                                </>
                            )}
                        </li>
                    </ul>
                    <div className="auth-nav">
                        {isAuthenticated ? (
                            <div className="user-menu">
                                <div className="user-info">
                                    👤 Hello, {user?.firstName}!
                                </div>
                                <button onClick={logout} className="logout-button">
                                    🚪 Logout
                                </button>
                            </div>
                        ) : (
                            <div className="auth-links">
                                <NavLink to="/login" className="auth-link">
                                    🔑 Login
                                </NavLink>
                                <NavLink to="/signup" className="auth-link signup-link">
                                    🎆 Sign Up
                                </NavLink>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;