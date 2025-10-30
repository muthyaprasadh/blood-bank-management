# 🩸 Blood Bank Management System

A comprehensive full-stack web application for managing blood donations, requests, and inventory with role-based authentication.

## 🚀 Features

### 👤 User Roles
- **Donor**: Register, schedule donations, view history
- **Recipient**: Request blood, track status
- **Admin**: Manage inventory, approve requests, view analytics

### 🔧 Core Features
- Role-based authentication (JWT)
- Blood donation scheduling
- Blood request management
- Inventory tracking by blood type
- Real-time notifications
- Google Maps integration
- Analytics dashboard

## 🛠️ Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Atlas)
- **Authentication**: JWT
- **Hosting**: Render

## 📁 Project Structure

```
blood-bank/
├── client/                 # Frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   └── package.json
├── server/                 # Backend application
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── index.js
├── package.json
└── README.md
```

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blood-bank
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   - Create `.env` file in root directory
   - Add MongoDB connection string
   - Add JWT secret
   - Add email configuration

4. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 🔧 Environment Variables

Create a `.env` file with the following variables:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
PORT=5000
NODE_ENV=development
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Donor Routes
- `POST /api/donor/schedule` - Schedule donation
- `GET /api/donor/history` - Get donation history
- `PUT /api/donor/profile` - Update profile

### Recipient Routes
- `POST /api/recipient/request` - Request blood
- `GET /api/recipient/requests` - Get request history
- `GET /api/recipient/status/:id` - Check request status

### Admin Routes
- `GET /api/admin/inventory` - Get blood inventory
- `PUT /api/admin/inventory` - Update inventory
- `GET /api/admin/requests` - Get all requests
- `PUT /api/admin/requests/:id` - Approve/reject request
- `GET /api/admin/analytics` - Get analytics data

## 🎯 Development Roadmap

- [x] Project structure setup
- [ ] Authentication system
- [ ] Donor dashboard & forms
- [ ] Recipient dashboard & requests
- [ ] Admin panel & inventory
- [ ] Notification system
- [ ] Google Maps integration
- [ ] Analytics & charts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License. 