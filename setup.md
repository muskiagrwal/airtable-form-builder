# Complete Airtable Form Builder Setup

## Quick Setup Guide

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` file with your Airtable credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/airtable-form-builder
SESSION_SECRET=your-super-secret-session-key
AIRTABLE_CLIENT_ID=your-airtable-client-id
AIRTABLE_CLIENT_SECRET=your-airtable-client-secret
AIRTABLE_REDIRECT_URI=http://localhost:5000/auth/airtable/callback
FRONTEND_URL=http://localhost:3000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

### 3. Run the Application
Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

### 4. Airtable OAuth Setup
1. Go to https://airtable.com/developers/web
2. Create new OAuth integration
3. Set redirect URL: `http://localhost:5000/auth/airtable/callback`
4. Copy Client ID and Secret to your .env file

## Project Structure
```
airtable-form-builder/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── middleware/      # Authentication
│   ├── package.json
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API calls
│   │   ├── context/     # React context
│   │   ├── utils/       # Utility functions
│   │   └── App.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
└── README.md
```

## Features Implemented
✅ Airtable OAuth authentication
✅ Dynamic form builder
✅ Conditional logic for form fields
✅ Form publishing and sharing
✅ Response collection in Airtable
✅ Form analytics and management
✅ Responsive UI with Tailwind CSS
✅ Error handling and validation
✅ Session management
✅ MongoDB data persistence

## API Endpoints
- `GET /auth/airtable` - Start OAuth flow
- `GET /auth/airtable/callback` - OAuth callback
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout
- `GET /api/forms` - Get user forms
- `POST /api/forms` - Create form
- `GET /api/forms/:id` - Get form by ID
- `PUT /api/forms/:id` - Update form
- `DELETE /api/forms/:id` - Delete form
- `GET /api/forms/public/:slug` - Get public form
- `POST /api/forms/:slug/submit` - Submit form
- `GET /api/airtable/bases` - Get Airtable bases
- `GET /api/airtable/bases/:baseId/tables` - Get tables
- `GET /api/airtable/bases/:baseId/tables/:tableId/fields` - Get fields

## Deployment
- Backend: Railway, Render, or Heroku
- Frontend: Vercel, Netlify
- Database: MongoDB Atlas

## GitHub Repository Creation
1. Initialize git: `git init`
2. Add files: `git add .`
3. Commit: `git commit -m "Initial commit: Complete MERN Airtable Form Builder"`
4. Create GitHub repo and push:
```bash
git remote add origin https://github.com/yourusername/airtable-form-builder.git
git branch -M main
git push -u origin main
```
