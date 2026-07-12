import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Secure token storage
const TokenStorage = {
  getToken: () => {
    try {
      return localStorage.getItem('token')
    } catch (error) {
      console.error('Error accessing token storage:', error)
      return null
    }
  },
  
  setToken: (token) => {
    try {
      localStorage.setItem('token', token)
    } catch (error) {
      console.error('Error setting token:', error)
    }
  },
  
  removeToken: () => {
    try {
      localStorage.removeItem('token')
    } catch (error) {
      console.error('Error removing token:', error)
    }
  },
  
  // For production, consider using httpOnly cookies
  // This is a more secure approach as it prevents XSS attacks
  // Contact your backend team to implement cookie-based authentication
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = TokenStorage.getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      TokenStorage.removeToken()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export { TokenStorage }
export default api
