# 🩸 Blood Bank Management System - Setup Guide

## 🚀 Quick Start

This guide will help you set up the Blood Bank Management System on your local machine.

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB Atlas** account (for cloud database)
- **Git**

## 🔧 Installation Steps

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd blood-bank
```

### 2. Install Dependencies
```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory:
```bash
cp env.example .env
```

Edit the `.env` file with your configuration:
```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/blood-bank?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

# Email Configuration (for notifications)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

# Google Maps API (for location features)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 4. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Create a database user with read/write permissions
5. Get your connection string
6. Replace the `MONGODB_URI` in your `.env` file

### 5. Start the Application

#### Development Mode
```bash
# Start the server (from root directory)
npm run dev

# Start the client (in a new terminal, from root directory)
npm run client
```

#### Production Mode
```bash
# Build the client
npm run build

# Start the server
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🏗️ Project Structure

```
blood-bank/
├── server/                 # Backend application
│   ├── config/            # Configuration files
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Custom middleware
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   └── index.js          # Server entry point
├── client/               # Frontend application
│   ├── public/           # Static files
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── contexts/     # React contexts
│   │   ├── pages/        # Page components
│   │   └── utils/        # Utility functions
│   └── package.json
├── package.json          # Root package.json
└── README.md
```

## 🔐 Authentication & Roles

The system supports three user roles:

### 👤 Donor
- Register and manage profile
- Check eligibility for donation
- Schedule blood donations
- View donation history
- Track donation statistics

### 🏥 Recipient
- Register and manage profile
- Request blood by type and location
- Track request status
- View request history

### 👨‍💼 Admin
- Manage all user accounts
- Approve/reject blood requests
- Manage blood inventory
- View analytics and reports
- Monitor system statistics

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Donor Routes
- `POST /api/donor/schedule` - Schedule donation
- `GET /api/donor/history` - Get donation history
- `GET /api/donor/eligibility` - Check eligibility

### Recipient Routes
- `POST /api/recipient/request` - Request blood
- `GET /api/recipient/requests` - Get request history
- `GET /api/recipient/availability` - Check blood availability

### Admin Routes
- `GET /api/admin/dashboard` - Admin dashboard data
- `GET /api/admin/inventory` - Get blood inventory
- `PUT /api/admin/inventory/:bloodType` - Update inventory
- `GET /api/admin/requests` - Get all requests
- `PUT /api/admin/requests/:id/approve` - Approve request
- `PUT /api/admin/requests/:id/reject` - Reject request

## 🎨 Frontend Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Modern UI** - Built with Tailwind CSS
- **Role-based Navigation** - Different menus for different user types
- **Form Validation** - Client-side and server-side validation
- **Real-time Notifications** - Toast notifications for user feedback
- **Protected Routes** - Role-based access control

## 🔧 Development

### Available Scripts

```bash
# Install all dependencies
npm run install-all

# Start development server
npm run dev

# Start client only
npm run client

# Build for production
npm run build

# Start production server
npm start
```

### Code Structure

- **Components**: Reusable UI components in `client/src/components/`
- **Pages**: Main page components in `client/src/pages/`
- **Contexts**: React contexts for state management
- **Utils**: Helper functions and utilities

## 🚀 Deployment

### Backend (Render/Heroku)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy the server

### Frontend (Netlify/Vercel)
1. Build the client: `npm run build`
2. Deploy the `client/build` folder

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check your connection string
   - Ensure your IP is whitelisted in MongoDB Atlas
   - Verify database user credentials

2. **Port Already in Use**
   - Change the PORT in your `.env` file
   - Kill processes using the port: `lsof -ti:5000 | xargs kill -9`

3. **Client Build Errors**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check for missing dependencies

4. **JWT Errors**
   - Ensure JWT_SECRET is set in your `.env` file
   - Make sure the secret is long and random

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |
| `EMAIL_USER` | Email for notifications | No |
| `EMAIL_PASS` | Email password | No |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key | No |
| `PORT` | Server port | No (default: 5000) |
| `NODE_ENV` | Environment mode | No (default: development) |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Review the API documentation
3. Create an issue in the repository

---

**Happy Coding! 🩸💻** 