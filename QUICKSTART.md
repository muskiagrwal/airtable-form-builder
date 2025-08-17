# 🚀 Airtable Form Builder - Quick Start

## 📋 Prerequisites
- Node.js 16+ 
- MongoDB (local or MongoDB Atlas)
- Airtable account

## ⚡ Quick Setup (5 minutes)

### 1️⃣ Clone & Install
```bash
git clone <your-repo-url>
cd airtable-form-builder

# Backend setup
cd backend
npm install
cp .env.example .env

# Frontend setup  
cd ../frontend
npm install
```

### 2️⃣ Airtable OAuth Setup
1. Visit [Airtable Developers](https://airtable.com/developers/web)
2. Create OAuth integration
3. Set redirect: `http://localhost:5000/auth/airtable/callback`
4. Copy Client ID & Secret

### 3️⃣ Environment Configuration
Edit `backend/.env`:
```env
AIRTABLE_CLIENT_ID=your_client_id_here
AIRTABLE_CLIENT_SECRET=your_client_secret_here
MONGODB_URI=mongodb://localhost:27017/airtable-form-builder
SESSION_SECRET=your-super-secret-key
```

### 4️⃣ Run Application
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

### 5️⃣ Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🎯 Core Features Implemented

✅ **Authentication**
- Airtable OAuth 2.0 integration
- Secure session management
- User profile handling

✅ **Form Builder**
- Drag & drop interface
- Airtable field integration
- Real-time preview
- Field validation

✅ **Conditional Logic**
- Show/hide fields based on responses
- Multiple condition support
- Real-time logic evaluation

✅ **Form Management**
- Create, edit, delete forms
- Publish/unpublish forms
- Form analytics & responses

✅ **Airtable Integration**
- Auto-sync with Airtable bases
- Real-time record creation
- Field type validation
- Error handling

✅ **Supported Field Types**
- Single line text
- Multi line text  
- Single select
- Multiple select
- File attachments

## 🌐 Deployment Ready

### Backend Deployment (Railway/Render)
```bash
# Set environment variables in deployment platform
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
AIRTABLE_CLIENT_ID=your_client_id
AIRTABLE_CLIENT_SECRET=your_client_secret
AIRTABLE_REDIRECT_URI=https://your-backend-url.com/auth/airtable/callback
FRONTEND_URL=https://your-frontend-url.com
SESSION_SECRET=your-production-secret
```

### Frontend Deployment (Vercel/Netlify)
```bash
# Build settings
Build command: npm run build
Publish directory: dist
```

## 📚 API Documentation

### Authentication
- `GET /auth/airtable` - Start OAuth flow
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout user

### Forms
- `GET /api/forms` - List user forms
- `POST /api/forms` - Create new form
- `GET /api/forms/:id` - Get form details
- `PUT /api/forms/:id` - Update form
- `DELETE /api/forms/:id` - Delete form
- `GET /api/forms/public/:slug` - Get public form
- `POST /api/forms/:slug/submit` - Submit form response

### Airtable
- `GET /api/airtable/bases` - Get user bases
- `GET /api/airtable/bases/:baseId/tables` - Get base tables
- `GET /api/airtable/bases/:baseId/tables/:tableId/fields` - Get table fields

## 🐛 Troubleshooting

**MongoDB Connection Issues**
```bash
# Start local MongoDB
mongod --dbpath /path/to/your/db
```

**CORS Issues**
- Ensure FRONTEND_URL matches your actual frontend URL
- Check Airtable redirect URI matches exactly

**OAuth Issues**
- Verify Airtable Client ID/Secret
- Check redirect URI in Airtable console
- Ensure callback URL is accessible

## 📞 Support
For issues or questions about this implementation, check the code comments or create GitHub issues.

---
**Ready to build amazing forms! 🎉**
