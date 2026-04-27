# 🌱 GreenFuel Market

A comprehensive marketplace platform for buying and selling sustainable materials and green fuel products. This platform connects buyers, sellers, transport providers, and administrators in an eco-friendly marketplace ecosystem.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Role-Based Access](#role-based-access)
- [Usage Guide](#usage-guide)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

GreenFuel Market is a full-stack web application that facilitates the trading of sustainable materials and eco-friendly products. The platform supports multiple user roles (Buyer, Seller, Transport, Admin) with role-specific dashboards and features.

### Key Highlights

- **Multi-Role System**: Four distinct user roles with customized dashboards
- **Secure Authentication**: JWT-based authentication with role-based access control
- **Payment Integration**: Razorpay payment gateway integration
- **Order Management**: Complete order lifecycle from purchase to delivery
- **Delivery Tracking**: Transport providers can manage deliveries
- **Admin Panel**: Comprehensive admin dashboard for platform management

## ✨ Features

### 🔐 Authentication & Authorization
- User registration with role selection (Buyer, Seller, Transport, Admin)
- Secure login with JWT tokens
- Role-based dashboard routing
- Protected API routes
- Session management

### 👤 Buyer Features
- Browse available materials and products
- Search and filter materials by category
- Add items to shopping cart
- Secure checkout with Razorpay
- View order history
- Track order status
- Download invoices

### 🏪 Seller Features
- List materials for sale
- Manage inventory (add, view, delete listings)
- View sales orders
- Track sales analytics
- Monitor low stock items
- View revenue statistics

### 🚚 Transport Features
- View available delivery requests
- Accept/reject delivery assignments
- Update delivery status (in transit, delivered)
- Track earnings
- Manage active deliveries

### 👨‍💼 Admin Features
- User management (view, update roles, delete)
- Material management (view, delete)
- Order management and oversight
- System analytics and statistics
- Platform-wide dashboard

### 🛒 Marketplace Features
- Browse materials by category (Raw Materials, Sustainable Products)
- Search functionality
- Material details with images
- Stock availability tracking
- Seller information display

## 🛠️ Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client (install with `npm install axios`)
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **React Hot Toast** - Toast notifications
- **React-to-PDF** - PDF generation for invoices

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Razorpay** - Payment gateway
- **Cloudinary** - Image hosting (optional)

## 📁 Project Structure

```
project/
├── BACKEND/
│   ├── models/
│   │   ├── User.js          # User model with roles
│   │   ├── Material.js      # Material/Product model
│   │   ├── Order.js         # Order model
│   │   ├── Delivery.js      # Delivery model
│   │   └── Bill.js          # Invoice/Bill model
│   ├── routes/
│   │   ├── authRoutes.js    # Authentication routes
│   │   ├── materials.js     # Material CRUD routes
│   │   ├── paymentRoutes.js # Payment processing
│   │   ├── orderRoutes.js   # Order management
│   │   ├── deliveryRoutes.js # Delivery management
│   │   └── adminRoutes.js   # Admin operations
│   ├── middleware/
│   │   ├── authMiddleware.js # JWT verification
│   │   └── roleMiddleware.js # Role-based authorization
│   ├── index.js             # Server entry point
│   └── package.json
│
├── FRONTEND/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Homepage/    # Homepage components
│   │   │   ├── Marketplace/  # Marketplace components
│   │   │   └── AuthWrapper.jsx
│   │   ├── pages/
│   │   │   ├── dashboards/
│   │   │   │   ├── BuyerDashboard.jsx
│   │   │   │   ├── SellerDashboard.jsx
│   │   │   │   ├── TransportDashboard.jsx
│   │   │   │   └── AdminDashboard.jsx
│   │   │   ├── Homepage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Marketplace.jsx
│   │   │   ├── BuyMaterials.jsx
│   │   │   ├── SellMaterial.jsx
│   │   │   └── Cart.jsx
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   └── package.json
│
└── README.md
```

## 🚀 Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd GreenFuelMarket-main/project
```

### Step 2: Backend Setup

```bash
cd BACKEND
npm install
```

Create a `.env` file in the `BACKEND` directory:

```env
# MongoDB Configuration
MONGO_URI=your_mongodb_connection_string
# OR use individual variables:
MONGO_URL=your_cluster_url
MONGO_USERNAME=your_username
MONGO_PASSWORD=your_password
MONGO_DATABASE=greenfuelmarket

# JWT Secret
JWT_SECRET=your_jwt_secret_key

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Server Configuration
PORT=5000
FRONTEND_URL=http://localhost:5173

# Session Secret
SESSION_SECRET=your_session_secret
```

### Step 3: Frontend Setup

```bash
cd ../FRONTEND
npm install
npm install axios  # Install axios if not already included
```

Create a `.env` file in the `FRONTEND` directory:

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### Step 4: Run the Application

**Terminal 1 - Backend:**
```bash
cd BACKEND
npm start
# or for development
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd FRONTEND
npm run dev
```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## ⚙️ Configuration

### MongoDB Setup

#### Option 1: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Add to `.env` as `MONGO_URI`

#### Option 2: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/greenfuelmarket`

### Razorpay Setup

1. Create account at [Razorpay](https://razorpay.com/)
2. Get API keys from Dashboard → Settings → API Keys
3. Add keys to both backend and frontend `.env` files

### Cloudinary Setup (Optional)

If you want to use Cloudinary for image uploads:

1. Create account at [Cloudinary](https://cloudinary.com/)
2. Get upload preset name
3. Update image upload code in `SellMaterial.jsx`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "buyer" // buyer | seller | transport | admin
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "token": "jwt_token_here",
  "role": "buyer",
  "name": "John Doe"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Material Endpoints

#### Get All Materials
```http
GET /api/materials
```

#### Add Material
```http
POST /api/materials
Content-Type: application/json

{
  "name": "Recycled Plastic",
  "category": "Plastics",
  "price": 100,
  "quantity": 50,
  "unit": "kg",
  "location": "Mumbai, India",
  "description": "High quality recycled plastic",
  "section": "raw",
  "phone": "1234567890",
  "email": "seller@example.com",
  "image": "image_url"
}
```

#### Delete Material
```http
DELETE /api/materials/:id
Authorization: Bearer <token>
```

### Order Endpoints

#### Get Buyer Orders
```http
GET /api/orders/buyer
Authorization: Bearer <token>
Requires: buyer role
```

#### Get Seller Orders
```http
GET /api/orders/seller
Authorization: Bearer <token>
Requires: seller role
```

### Payment Endpoints

#### Create Payment Order
```http
POST /api/payment/create-order
Content-Type: application/json

{
  "amount": 10000, // in paise
  "currency": "INR"
}
```

#### Verify Payment
```http
POST /api/payment/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "razorpay_order_id": "...",
  "razorpay_payment_id": "...",
  "razorpay_signature": "...",
  "customerDetails": {...},
  "cartItems": [...],
  "total": 1000
}
```

### Delivery Endpoints

#### Get Delivery Requests
```http
GET /api/deliveries/requests
Authorization: Bearer <token>
Requires: transport role
```

#### Accept Delivery
```http
POST /api/deliveries/:orderId/accept
Authorization: Bearer <token>
Requires: transport role
```

#### Update Delivery Status
```http
PUT /api/deliveries/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_transit" // pending | accepted | in_transit | delivered
}
```

### Admin Endpoints

#### Get Statistics
```http
GET /api/admin/stats
Authorization: Bearer <token>
Requires: admin role
```

#### Get All Users
```http
GET /api/admin/users
Authorization: Bearer <token>
Requires: admin role
```

#### Update User Role
```http
PUT /api/admin/users/:id/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "seller"
}
```

## 👥 Role-Based Access

### Buyer Role
- **Access**: Browse materials, purchase items, view orders
- **Dashboard**: Order history, purchase statistics, profile
- **Permissions**: 
  - View materials
  - Create orders
  - View own orders

### Seller Role
- **Access**: List materials, manage inventory, view sales
- **Dashboard**: Listings management, sales analytics, orders
- **Permissions**:
  - Create/edit/delete own materials
  - View sales orders
  - Access sales statistics

### Transport Role
- **Access**: View delivery requests, manage deliveries
- **Dashboard**: Delivery requests, active deliveries, earnings
- **Permissions**:
  - View pending deliveries
  - Accept/reject deliveries
  - Update delivery status

### Admin Role
- **Access**: Full platform management
- **Dashboard**: User management, material management, system stats
- **Permissions**:
  - Manage all users
  - Manage all materials
  - View all orders
  - Access system analytics

## 📖 Usage Guide

### For Buyers

1. **Register/Login**: Create an account or login
2. **Browse Materials**: Visit marketplace to browse available materials
3. **Add to Cart**: Click "Add to Cart" on desired items
4. **Checkout**: Go to cart, fill delivery details, proceed to payment
5. **Track Orders**: View orders in dashboard, track delivery status

### For Sellers

1. **Register as Seller**: Sign up and select "Seller" role
2. **List Materials**: Go to "List New Material" and fill details
3. **Manage Inventory**: View all listings in dashboard
4. **Monitor Sales**: Check orders and sales analytics
5. **Update Stock**: Delete listings when out of stock

### For Transport Providers

1. **Register as Transport**: Sign up and select "Transport" role
2. **View Requests**: Check available delivery requests
3. **Accept Deliveries**: Accept delivery assignments
4. **Update Status**: Mark deliveries as in transit or delivered
5. **Track Earnings**: Monitor completed deliveries and earnings

### For Administrators

1. **Admin Access**: Login with admin account
2. **User Management**: View, update roles, or delete users
3. **Material Management**: View and manage all materials
4. **System Analytics**: Monitor platform statistics
5. **Order Oversight**: View all orders across platform

## 🎨 Screenshots

### Homepage
- Modern, responsive design
- Hero section with call-to-action
- Features showcase
- Statistics and testimonials

### Dashboard Views
- **Buyer**: Order history, statistics, quick access to marketplace
- **Seller**: Inventory management, sales analytics, order tracking
- **Transport**: Delivery requests, active deliveries, earnings
- **Admin**: User management, platform statistics, system oversight

### Marketplace
- Material browsing with filters
- Search functionality
- Category-based navigation
- Detailed product pages

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-Based Access Control**: Middleware protection on routes
- **CORS Configuration**: Properly configured for security
- **Input Validation**: Frontend and backend validation
- **Error Handling**: Secure error messages

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration with all roles
- [ ] Login and authentication
- [ ] Role-based dashboard routing
- [ ] Material browsing and search
- [ ] Add to cart functionality
- [ ] Payment flow
- [ ] Order creation
- [ ] Seller material management
- [ ] Transport delivery management
- [ ] Admin user management
- [ ] Logout functionality

## 🐛 Troubleshooting

### Common Issues

**Backend not connecting to MongoDB**
- Check MongoDB connection string in `.env`
- Verify MongoDB service is running
- Check network connectivity

**Frontend can't reach backend**
- Verify `VITE_BACKEND_URL` in frontend `.env`
- Check backend server is running on correct port
- Verify CORS configuration

**Payment not working**
- Verify Razorpay keys in both `.env` files
- Check Razorpay account status
- Verify payment amount format (in paise)

**Authentication errors**
- Check JWT_SECRET is set
- Verify token is being sent in headers
- Check token expiration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Authors

- GreenFuel Market Development Team

## 🙏 Acknowledgments

- React community
- Express.js documentation
- MongoDB Atlas
- Razorpay for payment integration
- All open-source contributors

## 📞 Support

For support, email support@greenfuelmarket.com or create an issue in the repository.

---

**Made with ❤️ for a sustainable future**

