# Google OAuth Setup Instructions

This guide will help you set up Google OAuth authentication for the EventHub application.

## Step 1: Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Click on "Select a project" and then "New Project"
3. Enter a project name (e.g., "EventHub OAuth")
4. Click "Create"

## Step 2: Enable Google+ API

1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Google+ API" or "Google Identity"
3. Click on it and press "Enable"

## Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" (unless you have a Google Workspace account)
3. Fill in the required information:
   - App name: `EventHub`
   - User support email: Your email
   - Developer contact information: Your email
4. Add scopes:
   - `email`
   - `profile`
   - `openid`
5. Add test users (your email addresses for testing)

## Step 4: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Name: `EventHub Web Client`
5. Add Authorized JavaScript origins:
   - `http://localhost:3000`
   - `http://localhost:3001`
   - `http://localhost:3002`
6. Add Authorized redirect URIs:
   - `http://localhost:3000`
   - `http://localhost:3001`
   - `http://localhost:3002`
7. Click "Create"

## Step 5: Configure Environment Variables

### Backend (.env)
Add these lines to your backend `.env` file:
```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

### Frontend (.env)
Add this line to your frontend `.env` file:
```env
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id_here
```

**Note**: Only use the Client ID in the frontend, never the Client Secret!

## Step 6: Replace Placeholder Values

1. Copy your Google Client ID from the credentials page
2. Replace `your_google_client_id_here` in both `.env` files
3. Copy your Google Client Secret from the credentials page
4. Replace `your_google_client_secret_here` in the backend `.env` file

## Step 7: Restart Your Servers

1. Stop both frontend and backend servers
2. Restart the backend server: `npm run dev`
3. Restart the frontend server: `npm start`

## Testing

1. Go to the login or signup page
2. Click "Sign in with Google" or "Sign up with Google"
3. Complete the Google OAuth flow
4. You should be redirected back to the app and logged in

## Troubleshooting

### Common Issues:

1. **"redirect_uri_mismatch" error**
   - Make sure your authorized redirect URIs in Google Console match your frontend URL exactly

2. **"invalid_client" error**
   - Check that your Client ID is correctly copied in the frontend `.env` file
   - Make sure there are no extra spaces or characters

3. **Google login button not showing**
   - Check browser console for errors
   - Ensure the REACT_APP_GOOGLE_CLIENT_ID environment variable is set
   - Restart the frontend server after changing environment variables

4. **"Access blocked" error**
   - Add your email as a test user in the OAuth consent screen
   - Make sure the OAuth consent screen is properly configured

## Security Notes

- Never commit your `.env` files to version control
- Keep your Google Client Secret secure and never expose it to the frontend
- In production, update your authorized origins and redirect URIs to your production domain
- Consider setting up separate Google OAuth apps for development and production