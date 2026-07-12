import { createContext, useContext, useState, useEffect } from 'react'
import api, { TokenStorage } from '../services/api'

// Role hierarchy: ADMIN > FLEET_MANAGER > DISPATCHER > SAFETY_OFFICER > FINANCIAL_ANALYST
const ROLE_HIERARCHY = {
  ADMIN: 5,
  FLEET_MANAGER: 4,
  DISPATCHER: 3,
  SAFETY_OFFICER: 2,
  FINANCIAL_ANALYST: 1,
}

// Role permissions
const ROLE_PERMISSIONS = {
  ADMIN: ['all', 'admin'],
  FLEET_MANAGER: ['vehicles', 'drivers', 'routes', 'trips', 'maintenance', 'dashboard'],
  DISPATCHER: ['routes', 'trips', 'dashboard'],
  SAFETY_OFFICER: ['vehicles', 'drivers', 'maintenance', 'dashboard'],
  FINANCIAL_ANALYST: ['reports', 'trips', 'dashboard'],
}

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = TokenStorage.getToken()
    if (token) {
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me')
      setUser(response.data)
    } catch (error) {
      TokenStorage.removeToken()
    } finally {
      setLoading(false)
    }
  }

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    TokenStorage.setToken(response.data.token)
    setUser(response.data.user)
    return response.data
  }

  const register = async (userData) => {
    const response = await api.post('/auth/register', userData)
    TokenStorage.setToken(response.data.token)
    setUser(response.data.user)
    return response.data
  }

  const logout = () => {
    TokenStorage.removeToken()
    setUser(null)
  }

  // Check if user has required role
  const hasRole = (requiredRole) => {
    if (!user || !user.role) return false
    return ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[requiredRole]
  }

  // Check if user has exact role
  const hasExactRole = (role) => {
    return user?.role === role
  }

  // Check if user has permission for a resource
  const hasPermission = (resource) => {
    if (!user || !user.role) return false
    const permissions = ROLE_PERMISSIONS[user.role] || []
    return permissions.includes('all') || permissions.includes(resource)
  }

  // Get user role display name
  const getRoleDisplayName = () => {
    if (!user?.role) return 'Guest'
    return user.role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    hasRole,
    hasExactRole,
    hasPermission,
    getRoleDisplayName,
    role: user?.role,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
