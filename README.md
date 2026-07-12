# TransitOps - Transport Management System

A comprehensive full-stack Transport Management System built with modern web technologies for managing fleets, drivers, trips, maintenance, fuel logs, expenses, and analytics.

## 🚀 Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Recharts** - Data visualization
- **Lucide React** - Modern icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma ORM** - Database ORM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Zod** - Request validation
- **CORS** - Cross-origin support

## 📁 Project Structure

```
transitops/
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── contexts/      # React contexts
│   │   └── ...
│   └── package.json
├── backend/               # Node.js/Express backend
│   ├── src/
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Express middleware
│   │   ├── routes/        # API routes
│   │   ├── validators/    # Request validators
│   │   ├── config/        # Configuration
│   │   └── server.js
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   │   └── seed.js         # Database seeding
│   └── package.json
└── README.md
```

## 🛠️ Installation

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```bash
DATABASE_URL="postgresql://user:password@localhost:5432/transitops?schema=public"
JWT_SECRET=your-super-secret-jwt-key
```

5. Generate Prisma client:
```bash
npm run prisma generate
```

6. Run database migrations:
```bash
npm run prisma migrate
```

7. Seed database with sample data:
```bash
npm run prisma db seed
```

8. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Update `.env` with API URL:
```bash
VITE_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## ✨ Features

### Core Modules
- **Authentication System** - JWT-based authentication with role-based access control
- **Dashboard** - Real-time statistics, KPI cards, and interactive charts
- **Vehicle Management** - Complete CRUD with search, filter, sorting, pagination
- **Driver Management** - Driver profiles, license tracking, safety scores, expiry warnings
- **Trip Management** - Trip planning, dispatching, status management with business rules
- **Maintenance Management** - Vehicle maintenance tracking with automatic status updates
- **Fuel Log Management** - Fuel consumption tracking with efficiency calculations
- **Expense Management** - Expense tracking with operational cost calculations
- **Reports & Analytics** - Comprehensive reporting with data visualization and export
- **User Management** - User administration with role assignment and password management

### Business Rules
- **Vehicle Rules**: Unique registration numbers, retired/in-shop vehicles cannot be dispatched
- **Driver Rules**: Valid license required, suspended drivers cannot be dispatched
- **Trip Rules**: Available vehicles and drivers only, automatic status changes on dispatch/complete/cancel
- **Maintenance Rules**: Opening maintenance sets vehicle to IN_SHOP, completing restores to AVAILABLE
- **License Expiry**: Warning badges for licenses expiring within 30 days

### UI/UX Features
- Modern, clean interface with Tailwind CSS
- Responsive sidebar navigation
- Interactive data visualization with Recharts
- Form validation with React Hook Form and Zod
- Loading states and error handling
- Mobile-responsive design
- Confirmation dialogs for destructive actions
- CSV export for reports and analytics
- Status badges with color coding
- Real-time dashboard widgets

## 📊 Database Schema

### Entities
- **Users** - Authentication and authorization with roles (Admin, Fleet Manager, Dispatcher, Safety Officer, Financial Analyst)
- **Vehicles** - Fleet management with status tracking (Available, On Trip, In Shop, Retired)
- **Drivers** - Driver information with license tracking and safety scores
- **Routes** - Transportation routes with distance and duration
- **Trips** - Trip records with status tracking (Draft, Dispatched, Completed, Cancelled)
- **Maintenance** - Vehicle maintenance with priority and status
- **Fuel Logs** - Fuel consumption tracking with efficiency calculations
- **Expenses** - Expense tracking with type categorization

### Relationships
- Vehicles have many Trips, Maintenance records, Fuel Logs, and Expenses
- Drivers have many Trips
- Trips belong to one Vehicle and one Driver
- Fuel Logs can be associated with Trips

## 🔐 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Protected API routes with role-based access control
- Input validation with Zod schemas
- CORS configuration
- Environment variable management
- Prevents deletion of last admin user

## 👥 User Roles & Permissions

### Role Hierarchy
1. **Admin** - Full system access
2. **Fleet Manager** - Vehicles, Drivers, Routes, Trips, Maintenance, Dashboard
3. **Dispatcher** - Routes, Trips, Dashboard
4. **Safety Officer** - Vehicles, Drivers, Maintenance, Dashboard
5. **Financial Analyst** - Reports, Trips, Dashboard

### Role Permissions
- **Admin**: All permissions including user management
- **Fleet Manager**: Full fleet operations except user management
- **Dispatcher**: Trip and route management
- **Safety Officer**: Vehicle and driver safety monitoring
- **Financial Analyst**: Reports and financial data access

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `get /api/auth/me` - Get current user (protected)

### Vehicles
- `GET /api/vehicles` - Get all vehicles with search, filter, sort, pagination (protected)
- `GET /api/vehicles/:id` - Get vehicle by ID (protected)
- `POST /api/vehicles` - Create vehicle (protected)
- `put /api/vehicles/:id` - Update vehicle (protected)
- `DELETE /api/vehicles/:id` - Delete vehicle (protected)

### Drivers
- `GET /api/drivers` - Get all drivers with search, filter, sort, pagination (protected)
- `GET /api/drivers/:id` - Get driver by ID (protected)
- `POST /api/drivers` - Create driver (protected)
- `put /api/drivers/:id` - Update driver (protected)
- `DELETE /api/drivers/:id` - Delete driver (protected)

### Trips
- `GET /api/trips` - Get all trips with search, filter, sort, pagination (protected)
- `GET /api/trips/:id` - Get trip by ID (protected)
- `POST /api/trips` - Create trip (protected)
- `put /api/trips/:id` - Update trip (protected)
- `DELETE /api/trips/:id` - Delete trip (protected)

### Maintenance
- `GET /api/maintenance` - Get all maintenance records (protected)
- `GET /api/maintenance/:id` - Get maintenance by ID (protected)
- `POST /api/maintenance` - Create maintenance record (protected)
- `put /api/maintenance/:id` - Update maintenance record (protected)
- `DELETE /api/maintenance/:id` - Delete maintenance record (protected)

### Fuel Logs
- `GET /api/fuel-logs` - Get all fuel logs with search, filter, sort, pagination (protected)
- `GET /api/fuel-logs/stats` - Get fuel statistics (protected)
- `GET /api/fuel-logs/:id` - Get fuel log by ID (protected)
- `POST /api/fuel-logs` - Create fuel log (protected)
- `put /api/fuel-logs/:id` - Update fuel log (protected)
- `DELETE /api/fuel-logs/:id` - Delete fuel log (protected)

### Expenses
- `GET /api/expenses` - Get all expenses with search, filter, sort, pagination (protected)
- `GET /api/expenses/summary` - Get expense summary by vehicle and type (protected)
- `GET /api/expenses/monthly` - Get monthly expense summary (protected)
- `GET /api/expenses/:id` - Get expense by ID (protected)
- `POST /api/expenses` - Create expense (protected)
- `put /api/expenses/:id` - Update expense (protected)
- `DELETE /api/expenses/:id` - Delete expense (protected)

### Analytics
- `GET /api/analytics` - Get comprehensive analytics data (protected)
- `GET /api/analytics/dashboard-widgets` - Get dashboard widget data (protected)

### Reports
- `GET /api/reports/vehicles` - Generate vehicle report (protected)
- `GET /api/reports/drivers` - Generate driver report (protected)
- `GET /api/reports/trips` - Generate trip report (protected)
- `GET /api/reports/expenses` - Generate expense report (protected)
- `GET /api/reports/fuel` - Generate fuel report (protected)
- `GET /api/reports/maintenance` - Generate maintenance report (protected)

### Users (Admin only)
- `GET /api/users` - Get all users (protected, admin only)
- `GET /api/users/:id` - Get user by ID (protected, admin only)
- `POST /api/users` - Create user (protected, admin only)
- `put /api/users/:id` - Update user (protected, admin only)
- `DELETE /api/users/:id` - Delete user (protected, admin only)
- `POST /api/users/:id/reset-password` - Reset user password (protected, admin only)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (protected)

## 🎨 Default Credentials

After running the seed script, you can login with:

**Admin User:**
- Email: `admin@transitops.com`
- Password: `admin123`

**Demo Users:**
- Fleet Manager: `fleet@transitops.com` / `fleet123`
- Dispatcher: `dispatcher@transitops.com` / `dispatch123`
- Safety Officer: `safety@transitops.com` / `safety123`
- Financial Analyst: `finance@transitops.com` / `finance123`

## 📊 Sample Data

The seed script creates:
- 5 Users (1 admin + 4 role-based users)
- 20 Vehicles with various types and statuses
- 20 Drivers with license information and safety scores
- 50 Trips with different statuses
- 20 Fuel logs with efficiency data
- 20 Expenses across different categories
- 10 Maintenance records with various priorities

## 🚀 Getting Started

1. Start the PostgreSQL database
2. Configure backend environment variables
3. Run backend migrations: `npm run prisma migrate`
4. Seed database: `npm run prisma db seed`
5. Start the backend server: `npm run dev`
6. Configure frontend environment variables
7. Start the frontend server: `npm run dev`
8. Open `http://localhost:5173` in your browser
9. Login with admin credentials
10. Explore the dashboard and all management modules

## 📄 License

This project is licensed under the ISC License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
