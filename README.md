# 🌍 LandGuard - Land Degradation Reporter

A comprehensive web application for reporting and monitoring land degradation issues worldwide. Built with modern web technologies to help communities track environmental changes.

## 🚀 Live Demo

- **Frontend**: [https://land-degredation.netlify.app](https://land-degredation.netlify.app)
- **Backend API**: [https://land-degredation-hackathon-2025.onrender.com](https://land-degredation-hackathon-2025.onrender.com)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [API Documentation](#api-documentation)
- [Usage Guide](#usage-guide)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### 🔐 Authentication System
- User registration and login
- JWT-based authentication
- Role-based access (User/Admin)
- Secure password hashing

### 📝 Report Management
- Submit land degradation reports with images
- Multiple degradation types (deforestation, soil erosion, etc.)
- Severity level classification
- Location tracking with GPS
- Real-time report status updates

### 👨‍💼 Admin Dashboard
- View all submitted reports
- Moderate report status
- User management
- Analytics and statistics

### 📱 User Experience
- Responsive design for all devices
- Drag & drop image upload
- Real-time form validation
- Interactive maps and location services

## 🛠 Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid & Flexbox
- **JavaScript (ES6+)** - Client-side functionality
- **Font Awesome** - Icons
- **Netlify** - Hosting & CDN

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Multer** - File uploads
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests

### Deployment
- **Netlify** - Frontend hosting
- **Render** - Backend hosting
- **MongoDB Atlas** - Cloud database

## 🚀 Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Git

### 1. Clone the Repository

```bash
git clone(https://github.com/iampunit123/LAND--DEGREDATION-HACKATHON-2025.git)
cd land-degredation-hackathon--2025
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Environment setup
cp .env.example .env
```

Configure your `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/land-degradation
JWT_SECRET=your-super-secret-jwt-key-here
NODE_ENV=development
PORT=5000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# No build process needed - pure HTML/CSS/JS
# Just serve the files with any static server
```

### 4. Run the Application

**Backend (Terminal 1):**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Frontend (Terminal 2):**
```bash
cd frontend

# Using Python
python -m http.server 8000

# Using Node.js
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Visit: `http://localhost:8000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Report Endpoints

#### Submit Report
```http
POST /api/reports
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "name": "Report Title",
  "location": "City, Country",
  "description": "Detailed description...",
  "degradationType": "deforestation",
  "severity": "high",
  "image": <file>
}
```

#### Get User Reports
```http
GET /api/reports/my-reports
Authorization: Bearer <token>
```

#### Get All Reports (Admin)
```http
GET /api/reports
Authorization: Bearer <token>
```

## 👥 Usage Guide

### For Regular Users

1. **Registration & Login**
   - Visit the login page
   - Click "Sign up here" to create account
   - Or use demo accounts for quick testing

2. **Submit a Report**
   - Click "Report an Issue"
   - Fill in report details:
     - Your name and email
     - Location (or use GPS)
     - Issue type and severity
     - Detailed description
     - Upload supporting images
   - Submit the report

3. **View Your Reports**
   - Check "View Reports" section
   - Track report status (Pending/Reviewed/Resolved)
   - See all your submitted issues

### For Administrators

1. **Admin Login**
   - Use admin demo credentials:
     - Email: `admin@landguard.com`
     - Password: `admin123`

2. **Admin Dashboard**
   - Access all user reports
   - Update report status
   - Monitor system statistics
   - Manage user accounts

### Demo Accounts

**Regular User:**
- Email: `user@landguard.com`
- Password: `user123`

**Administrator:**
- Email: `admin@landguard.com`
- Password: `admin123`

## 🌐 Deployment

### Frontend (Netlify)

1. **Build Setup**
   - No build process required
   - Pure HTML/CSS/JS files

2. **Deploy to Netlify**
   ```bash
   # Connect your GitHub repo to Netlify
   # Set build settings:
   #   Build command: (leave empty)
   #   Publish directory: frontend
   #   Environment variables:
   #     REACT_APP_API_URL = https://your-backend.onrender.com
   ```

### Backend (Render)

1. **Environment Variables**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/land-degradation
   JWT_SECRET=your-production-secret
   NODE_ENV=production
   ```

2. **Render Configuration**
   - Runtime: Node.js
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: Production

### Database (MongoDB Atlas)

1. **Create Cluster**
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create free cluster
   - Get connection string

2. **Network Access**
   - Add IP `0.0.0.0/0` for all access
   - Or add specific Render IPs

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend CORS includes your Netlify domain
   - Check environment variables

2. **Database Connection**
   - Verify MongoDB Atlas connection string
   - Check network access settings

3. **File Uploads**
   - Ensure uploads directory exists
   - Check file size limits (5MB default)

4. **Authentication Issues**
   - Verify JWT secret matches
   - Check token expiration

### Development Tips

- Use browser developer tools for debugging
- Check network tab for API requests
- Monitor backend logs for errors
- Test with different user roles

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Setup

```bash
# Backend development with auto-restart
cd backend
npm run dev

# Frontend development with Live Server
# Use VS Code Live Server extension
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Icons by [Font Awesome](https://fontawesome.com)
- Images by [Unsplash](https://unsplash.com)
- Hosting by [Netlify](https://netlify.com) & [Render](https://render.com)
- Database by [MongoDB Atlas](https://mongodb.com/atlas)

## 📞 Support

For support and questions:
- Email: asherpunit@gmail.com
- GitHub Issues: [Create Issue](https://github.com/iampunit123/land-degredation-hackathon--2025/issues)

## 🔗 Links

- **Live Demo**: [https://land-degredation.netlify.app](https://land-degredation.netlify.app)
- **Backend API**: [https://land-degredation-hackathon-2025.onrender.com](https://land-degredation-hackathon-2025.onrender.com)
- **GitHub Repository**: [https://github.com/iampunit123/land-degredation-hackathon--2025](https://github.com/iampunit123/land-degredation-hackathon--2025)

---

<div align="center">

**Made with ❤️ for a better planet**

*Help us monitor and protect our environment from land degradation*

</div>
