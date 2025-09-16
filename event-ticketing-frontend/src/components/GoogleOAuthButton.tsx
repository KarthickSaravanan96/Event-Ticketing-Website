import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface GoogleOAuthButtonProps {
  mode: 'signin' | 'signup';
  onError?: (error: string) => void;
  disabled?: boolean;
}

const GoogleOAuthButton: React.FC<GoogleOAuthButtonProps> = ({ mode, onError, disabled = false }) => {
  const { googleAuth } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      console.log('Google OAuth Response:', credentialResponse);
      if (credentialResponse.credential) {
        console.log('Sending credential to backend...');
        await googleAuth(credentialResponse.credential);
        navigate('/');
      } else {
        console.error('No credential in Google response:', credentialResponse);
        throw new Error('No credential received from Google');
      }
    } catch (error: any) {
      console.error('Google OAuth error:', error);
      console.error('Error details:', error.response?.data || error.message);
      if (onError) {
        onError(error.message || 'Google authentication failed');
      }
    }
  };

  const handleGoogleError = () => {
    console.error('Google OAuth error');
    if (onError) {
      onError('Google authentication failed');
    }
  };

  if (disabled) {
    return (
      <div style={{ 
        marginBottom: '1rem', 
        opacity: 0.6, 
        pointerEvents: 'none' 
      }}>
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          text={mode === 'signin' ? 'signin_with' : 'signup_with'}
          shape="rectangular"
          theme="outline"
          size="large"
        />
      </div>
    );
  }

  return (
    <div style={{ marginBottom: '1rem' }}>
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        text={mode === 'signin' ? 'signin_with' : 'signup_with'}
        shape="rectangular"
        theme="outline"
        size="large"
      />
    </div>
  );
};

export default GoogleOAuthButton;
