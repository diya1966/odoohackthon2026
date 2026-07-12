# TransitOps Authentication Module

A comprehensive authentication and authorization system with role-based access control (RBAC).

## Features

- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - 5 distinct user roles with hierarchical permissions
- **Password Security** - bcrypt hashing with salt rounds
- **Protected Routes** - Both frontend and backend route protection
- **Secure Token Storage** - Encapsulated token management with error handling
- **Professional UI** - Modern, responsive login/register pages
- **Role-Based Navigation** - Dynamic sidebar based on user permissions

## User Roles

### Role Hierarchy (Highest to Lowest)
1. **ADMIN** - Full system access
2. **FLEET_MANAGER** - Manage vehicles and drivers
3. **DISPATCHER** - Route and trip management
4. **SAFETY_OFFICER** - Safety and maintenance oversight
5. **FINANCIAL_ANALYST** - Reports and analytics access

### Role Permissions

| Role | Dashboard | Vehicles | Drivers | Routes | Maintenance | Reports |
|------|-----------|----------|---------|--------|-------------|---------|
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| FLEET_MANAGER | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| DISPATCHER | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| SAFETY_OFFICER | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| FINANCIAL_ANALYST | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |

## Backend Implementation

### Database Schema (Prisma)

```prisma
enum UserRole {
  ADMIN
  FLEET_MANAGER
  DISPATCHER
  SAFETY_OFFICER
  FINANCIAL_ANALYST
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  password  String
  role      UserRole @default(ADMIN)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Authentication Middleware

**Location:** `backend/src/middleware/auth.js`

- Validates JWT tokens
- Fetches current user data from database
- Attaches user info to request object
- Returns 401 for invalid/missing tokens

### Role-Based Access Control Middleware

**Location:** `backend/src/middleware/roleAuth.js`

Available middleware functions:
- `requireRole(...roles)` - Requires exact role match
- `requireMinRole(role)` - Requires minimum role level
- `requirePermission(resource)` - Requires specific resource permission

### Protected API Routes

All resource routes are protected with role-based permissions:

```javascript
// Example: Vehicles route
router.get('/', auth, requirePermission('vehicles'), getAllVehicles)
router.post('/', auth, requirePermission('vehicles'), validate(vehicleSchema), createVehicle)
```

### Demo Users (Seed Data)

Run `npm run prisma:seed` to create demo users:

| Email | Password | Role |
|-------|----------|------|
| admin@transitops.com | admin123 | ADMIN |
| fleet@transitops.com | fleet123 | FLEET_MANAGER |
| dispatcher@transitops.com | dispatch123 | DISPATCHER |
| safety@transitops.com | safety123 | SAFETY_OFFICER |
| finance@transitops.com | finance123 | FINANCIAL_ANALYST |

## Frontend Implementation

### Authentication Context

**Location:** `frontend/src/contexts/AuthContext.jsx`

Provides:
- `user` - Current user object
- `isAuthenticated` - Boolean authentication status
- `login(credentials)` - Login function
- `register(userData)` - Registration function
- `logout()` - Logout function
- `hasRole(role)` - Check if user has required role
- `hasPermission(resource)` - Check if user has resource permission
- `getRoleDisplayName()` - Get formatted role name

### Secure Token Storage

**Location:** `frontend/src/services/api.js`

Encapsulated token management with:
- Error handling for storage access
- Automatic token injection in API requests
- Automatic token cleanup on 401 errors
- Comments about production security (httpOnly cookies)

### Protected Routes

**Location:** `frontend/src/components/common/ProtectedRoute.jsx`

- Basic authentication check
- Redirects to login if not authenticated
- Loading state during authentication check

**Location:** `frontend/src/components/common/RoleProtectedRoute.jsx`

- Role-based protection
- Permission-based protection
- User-friendly access denied messages

### Role-Based Navigation

**Location:** `frontend/src/components/layout/Sidebar.jsx`

- Dynamic menu items based on user permissions
- User info display with role badge
- Responsive mobile menu

### Login Page

**Location:** `frontend/src/pages/Login.jsx`

Features:
- Professional gradient design
- Email/password fields with icons
- Password visibility toggle
- Remember me functionality
- Error/success messages
- Loading states
- Demo credentials display
- Forgot password link

### Register Page

**Location:** `frontend/src/pages/Register.jsx`

Features:
- Role selection dropdown
- Password confirmation
- Password visibility toggles
- Real-time validation
- Error/success messages
- Loading states

## Security Features

### Password Security
- bcrypt hashing with 10 salt rounds
- Minimum 6 character password requirement
- Password confirmation on registration

### Token Security
- JWT tokens with configurable expiration (default: 7 days)
- Token stored in localStorage with error handling
- Automatic token refresh on API calls
- Token cleanup on logout/401 errors

### API Security
- All protected routes require authentication
- Role-based access control on all resource endpoints
- Input validation with Zod schemas
- CORS configuration
- Error handling middleware

### Production Recommendations
1. Use httpOnly cookies for token storage (prevents XSS)
2. Implement token refresh mechanism
3. Add rate limiting to authentication endpoints
4. Enable HTTPS only
5. Implement account lockout after failed attempts
6. Add email verification for registration
7. Implement password reset functionality

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
  - Body: `{ name, email, password, role? }`
  - Response: `{ token, user }`

- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  - Response: `{ token, user }`

- `GET /api/auth/me` - Get current user
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ id, name, email, role, createdAt }`

### Protected Resources

All resource endpoints follow this pattern:
- `GET /api/{resource}` - List all items
- `GET /api/{resource}/:id` - Get single item
- `POST /api/{resource}` - Create new item
- `PUT /api/{resource}/:id` - Update item
- `DELETE /api/{resource}/:id` - Delete item

Each endpoint requires:
1. Valid JWT token
2. Appropriate role permission

## Setup Instructions

### Backend Setup

1. Update `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/transitops?schema=public"
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
```

2. Run database migrations:
```bash
npm run prisma:migrate
```

3. Seed demo users:
```bash
npm run prisma:seed
```

4. Start server:
```bash
npm run dev
```

### Frontend Setup

1. Update `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

## Testing Authentication

### Using Demo Users

1. Navigate to `http://localhost:5173/login`
2. Use any demo credential from the table above
3. Observe role-based navigation in sidebar
4. Test different roles to see permission differences

### Testing Protected Routes

1. Login with a user
2. Try accessing different sections
3. Observe access denied messages for unauthorized resources
4. Logout and try accessing protected routes directly

## Troubleshooting

### Common Issues

**Token not persisting:**
- Check browser console for storage errors
- Verify localStorage is accessible
- Check browser privacy settings

**Permission denied errors:**
- Verify user role in database
- Check role permissions configuration
- Ensure middleware is applied correctly

**Login failures:**
- Verify user exists in database
- Check password hash comparison
- Verify JWT secret matches between frontend/backend

**Migration errors:**
- Ensure PostgreSQL is running
- Verify DATABASE_URL is correct
- Check database user permissions

## Future Enhancements

- [ ] Email verification
- [ ] Password reset functionality
- [ ] Two-factor authentication
- [ ] Session management
- [ ] Audit logging
- [ ] OAuth integration
- [ ] Token refresh mechanism
- [ ] Account lockout policy
