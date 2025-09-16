import React from 'react';

// Extend Window interface to include Google APIs
declare global {
    interface Window {
        google?: {
            accounts?: any;
        };
    }
}

const GoogleOAuthDebug: React.FC = () => {
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    
    const testGoogleToken = async () => {
        console.log('Google Client ID:', clientId);
        console.log('Current domain:', window.location.origin);
        
        // Test if Google API is loaded
        if (typeof window.google !== 'undefined' && window.google.accounts) {
            console.log('Google OAuth API is loaded');
        } else {
            console.error('Google OAuth API is not loaded');
        }
    };
    
    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
            <h3>Google OAuth Debug Info</h3>
            <p><strong>Client ID:</strong> {clientId || 'NOT SET'}</p>
            <p><strong>Current Origin:</strong> {window.location.origin}</p>
            <button onClick={testGoogleToken}>Test Google OAuth Setup</button>
        </div>
    );
};

export default GoogleOAuthDebug;