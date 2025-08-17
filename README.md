# Airtable Form Builder - MERN Stack Application

A full-stack application that allows users to authenticate with Airtable, create custom forms using their Airtable base fields, apply conditional logic, and save responses directly to Airtable.

## Features

- 🔐 Airtable OAuth authentication
- 📝 Dynamic form builder with Airtable field integration
- 🔄 Conditional logic for form questions
- 💾 Direct form responses saving to Airtable
- 📱 Responsive React frontend
- 🚀 Express.js backend with MongoDB

## Tech Stack

- **Frontend**: React 18, React Router, Axios, Tailwind CSS
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: Airtable OAuth 2.0
- **API Integration**: Airtable REST API

## Project Structure

```
airtable-form-builder/
├── backend/                 # Express.js API server
│   ├── controllers/        # Route controllers
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── services/          # Business logic & Airtable integration
│   ├── middleware/        # Authentication & validation middleware
│   └── server.js          # Main server file
├── frontend/               # React application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service calls
│   │   ├── context/       # React context for state management
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
└── README.md              # This file
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Airtable account with OAuth app

### Airtable OAuth App Setup

1. Go to [Airtable Developers](https://airtable.com/developers/web/guides/oauth-integrations)
2. Create a new OAuth integration
3. Configure redirect URL: `http://localhost:5000/auth/airtable/callback`
4. Note your Client ID and Client Secret

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

4. Create environment files (see .env.example files)

### Running the Application

1. Start MongoDB service
2. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

3. Start the frontend development server:
   ```bash
   cd frontend
   npm start
   ```

4. Open http://localhost:3000 in your browser

## Supported Airtable Field Types

- Short text
- Long text  
- Single select
- Multi select
- Attachment (File Upload)

## Conditional Logic

The application supports dynamic form logic where questions can be shown/hidden based on previous answers. For example:
- "Show GitHub URL field only if Role = Engineer"
- "Show experience details only if Years of Experience > 2"

## API Endpoints

### Authentication
- `GET /auth/airtable` - Initiate Airtable OAuth
- `GET /auth/airtable/callback` - OAuth callback
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user

### Forms
- `GET /api/forms` - Get user's forms
- `POST /api/forms` - Create new form
- `GET /api/forms/:id` - Get specific form
- `PUT /api/forms/:id` - Update form
- `DELETE /api/forms/:id` - Delete form

### Airtable Integration
- `GET /api/airtable/bases` - Get user's Airtable bases
- `GET /api/airtable/bases/:baseId/tables` - Get tables from base
- `GET /api/airtable/bases/:baseId/tables/:tableId/fields` - Get fields from table
- `POST /api/airtable/records` - Create record in Airtable

### Form Responses
- `POST /api/forms/:id/submit` - Submit form response
- `GET /api/forms/:id/responses` - Get form responses

## Deployment

### Backend (Railway/Render)
1. Create account on Railway or Render
2. Connect GitHub repository
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Create account on Vercel or Netlify
2. Connect GitHub repository
3. Set build command: `npm run build`
4. Set publish directory: `build`
5. Deploy

## Environment Variables

See `.env.example` files in both backend and frontend directories for required environment variables.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License
