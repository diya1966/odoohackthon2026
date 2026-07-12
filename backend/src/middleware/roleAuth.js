// Role-based access control middleware
// Role hierarchy: ADMIN > FLEET_MANAGER > DISPATCHER > SAFETY_OFFICER > FINANCIAL_ANALYST

const ROLE_HIERARCHY = {
  ADMIN: 5,
  FLEET_MANAGER: 4,
  DISPATCHER: 3,
  SAFETY_OFFICER: 2,
  FINANCIAL_ANALYST: 1,
}

// Check if user has required role
export const hasRole = (userRole, requiredRole) => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

// Middleware to check if user has required role
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const userRole = req.user.role

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: `Required role: ${allowedRoles.join(' or ')}, Your role: ${userRole}`
      })
    }

    next()
  }
}

// Middleware to check if user has minimum role level
export const requireMinRole = (minRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const userRole = req.user.role

    if (!hasRole(userRole, minRole)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: `Minimum required role: ${minRole}, Your role: ${userRole}`
      })
    }

    next()
  }
}

// Role permissions configuration
export const ROLE_PERMISSIONS = {
  ADMIN: ['all'],
  FLEET_MANAGER: ['vehicles', 'drivers', 'routes', 'trips', 'maintenance', 'dashboard'],
  DISPATCHER: ['routes', 'trips', 'dashboard'],
  SAFETY_OFFICER: ['vehicles', 'drivers', 'maintenance', 'dashboard'],
  FINANCIAL_ANALYST: ['reports', 'trips', 'dashboard'],
}

// Check if user has permission for a resource
export const hasPermission = (userRole, resource) => {
  const permissions = ROLE_PERMISSIONS[userRole] || []
  return permissions.includes('all') || permissions.includes(resource)
}

// Middleware to check resource permission
export const requirePermission = (resource) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const userRole = req.user.role

    if (!hasPermission(userRole, resource)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: `You don't have permission to access ${resource}`
      })
    }

    next()
  }
}
