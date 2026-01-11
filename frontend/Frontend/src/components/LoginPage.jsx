import React, { useState } from 'react';
import './LoginPage.css';

const LoginPage = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // In a real app, this would integrate with Google OAuth
      // For now, we'll simulate a successful login
      setTimeout(() => {
        const userData = {
          id: 'google_user_123',
          name: 'Demo User',
          email: 'demo@example.com',
          avatar: 'https://picsum.photos/seed/user123/100/100.jpg',
          provider: 'google'
        };
        
        onLogin(userData);
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      setError('Failed to login with Google');
      setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    const userData = {
      id: 'guest_user_123',
      name: 'Guest User',
      email: 'guest@example.com',
      avatar: 'https://picsum.photos/seed/guest/100/100.jpg',
      provider: 'guest'
    };
    
    onLogin(userData);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            📝 AI Notes App
          </div>
          <h1>Welcome Back!</h1>
          <p>Sign in to access your notes</p>
        </div>

        <div className="login-form">
          <button 
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="btn btn-google"
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Connecting to Google...
              </>
            ) : (
              <>
                <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </>
            )}
          </button>

          <div className="divider">
            <span>or</span>
          </div>

          <button 
            onClick={handleGuestLogin}
            className="btn btn-guest"
          >
            👤 Continue as Guest
          </button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="login-footer">
          <p>
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
