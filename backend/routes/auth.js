const express = require('express');
const axios = require('axios');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Generate OAuth URL
router.get('/airtable', (req, res) => {
  const clientId = process.env.AIRTABLE_CLIENT_ID;
  const redirectUri = process.env.AIRTABLE_REDIRECT_URI;
  const state = Math.random().toString(36).substring(7); // Simple state for CSRF protection
  
  // Store state in session for verification
  req.session.oauthState = state;
  
  const authUrl = `https://airtable.com/oauth2/v1/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}&scope=data.records:read data.records:write data.recordComments:read data.recordComments:write schema.bases:read`;
  
  res.json({ authUrl });
});

// Handle OAuth callback
router.get('/airtable/callback', async (req, res) => {
  try {
    const { code, state, error } = req.query;
    
    // Check for OAuth errors
    if (error) {
      console.error('OAuth error:', error);
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
    }
    
    // Verify state to prevent CSRF attacks
    if (state !== req.session.oauthState) {
      console.error('State mismatch in OAuth callback');
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=invalid_state`);
    }
    
    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=no_code`);
    }

    // Exchange code for access token
    const tokenResponse = await axios.post('https://airtable.com/oauth2/v1/token', {
      client_id: process.env.AIRTABLE_CLIENT_ID,
      client_secret: process.env.AIRTABLE_CLIENT_SECRET,
      redirect_uri: process.env.AIRTABLE_REDIRECT_URI,
      code: code,
      grant_type: 'authorization_code'
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const { access_token, refresh_token, expires_in } = tokenResponse.data;

    // Get user profile from Airtable
    const profileResponse = await axios.get('https://api.airtable.com/v0/meta/whoami', {
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Content-Type': 'application/json'
      }
    });

    const profile = profileResponse.data;

    // Calculate token expiration
    const expiresAt = expires_in ? new Date(Date.now() + expires_in * 1000) : null;

    // Find or create user
    let user = await User.findOne({ airtableId: profile.id });
    
    if (user) {
      // Update existing user
      user.accessToken = access_token;
      user.refreshToken = refresh_token;
      user.tokenExpiresAt = expiresAt;
      user.airtableProfile = profile;
      user.email = profile.email;
      user.name = profile.name;
      await user.updateLastLogin();
    } else {
      // Create new user
      user = new User({
        airtableId: profile.id,
        email: profile.email,
        name: profile.name,
        accessToken: access_token,
        refreshToken: refresh_token,
        tokenExpiresAt: expiresAt,
        airtableProfile: profile
      });
      await user.save();
    }

    // Store user ID in session
    req.session.userId = user._id;
    
    // Clear OAuth state
    delete req.session.oauthState;
    
    // Redirect to frontend dashboard
    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);

  } catch (error) {
    console.error('OAuth callback error:', error.response?.data || error.message);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
  }
});

// Get current user
router.get('/me', requireAuth, (req, res) => {
  const user = req.user.toObject();
  delete user.accessToken;
  delete user.refreshToken;
  
  res.json({
    user,
    isAuthenticated: true
  });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Session destruction error:', err);
      return res.status(500).json({ error: 'Failed to logout' });
    }
    
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
});

// Check authentication status
router.get('/status', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.json({ isAuthenticated: false });
    }

    const user = await User.findById(req.session.userId);
    if (!user || !user.isActive) {
      req.session.destroy();
      return res.json({ isAuthenticated: false });
    }

    const userData = user.toObject();
    delete userData.accessToken;
    delete userData.refreshToken;

    res.json({
      isAuthenticated: true,
      user: userData
    });
  } catch (error) {
    console.error('Auth status error:', error);
    res.json({ isAuthenticated: false });
  }
});

module.exports = router;
