import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Route, 
  BarChart3,
  Menu,
  X,
  Shield,
  Wrench,
  Fuel,
  IndianRupee,
  Settings
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

const Sidebar = () => {
  const location = useLocation()
  const { user, hasPermission, getRoleDisplayName } = useAuth()
  const [isOpen, setIsOpen] = useState(false)

  // Role-based menu items
  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'dashboard' },
    { path: '/vehicles', icon: Truck, label: 'Vehicles', permission: 'vehicles' },
    { path: '/drivers', icon: Users, label: 'Drivers', permission: 'drivers' },
    { path: '/trips', icon: Route, label: 'Trips', permission: 'routes' },
    { path: '/routes', icon: Route, label: 'Routes', permission: 'routes' },
    { path: '/maintenance', icon: Wrench, label: 'Maintenance', permission: 'maintenance' },
    { path: '/fuel-logs', icon: Fuel, label: 'Fuel Logs', permission: 'maintenance' },
    { path: '/expenses', icon: IndianRupee, label: 'Expenses', permission: 'maintenance' },
    { path: '/reports', icon: BarChart3, label: 'Reports', permission: 'reports' },
    { path: '/users', icon: Settings, label: 'Users', permission: 'admin' },
  ]

  // Filter menu items based on user permissions
  const filteredMenuItems = menuItems.filter(item => 
    hasPermission(item.permission)
  )

  const isActive = (path) => location.pathname === path

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-blue-600">TransitOps</h1>
            <p className="text-sm text-gray-500 mt-1">Transport Management</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200
                    ${isActive(item.path)
                      ? 'bg-blue-50 text-blue-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Shield size={20} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || ''}</p>
                <p className="text-xs text-blue-600 font-medium mt-0.5">
                  {getRoleDisplayName()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

export default Sidebar
