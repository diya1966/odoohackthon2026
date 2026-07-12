# TransitOps Frontend

A modern React-based frontend for the TransitOps Transport Management System.

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Axios** - HTTP client
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Recharts** - Data visualization
- **React Icons** - Icon library
- **Lucide React** - Modern icon set

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Start the development server:
```bash
npm run dev
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── common/       # Reusable components
│   │   ├── layout/       # Layout components (Sidebar, Navbar)
│   │   ├── auth/         # Authentication components
│   │   ├── dashboard/    # Dashboard components
│   │   ├── vehicles/     # Vehicle management components
│   │   ├── drivers/      # Driver management components
│   │   ├── routes/       # Route management components
│   │   └── reports/      # Report components
│   ├── pages/            # Page components
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API services
│   ├── utils/            # Utility functions
│   ├── contexts/         # React contexts
│   ├── types/            # TypeScript types
│   └── assets/           # Static assets
├── public/               # Public assets
└── index.html            # HTML template
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features

- **Authentication** - Login and registration with JWT
- **Dashboard** - Overview with statistics and charts
- **Vehicle Management** - CRUD operations for vehicles
- **Driver Management** - CRUD operations for drivers
- **Route Management** - CRUD operations for routes
- **Reports** - Analytics and reporting with Recharts
- **Responsive Design** - Mobile-friendly layout
- **Protected Routes** - Authentication-based route protection

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:5000/api)
