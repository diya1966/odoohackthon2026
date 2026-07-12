import { useState, useEffect } from 'react'
import { 
  Truck, 
  Users, 
  Route, 
  TrendingUp, 
  AlertCircle, 
  Fuel, 
  IndianRupee,
  Wrench,
  Calendar,
  ArrowUp,
  ArrowDown,
  MoreHorizontal
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from 'recharts'
import api from '../services/api'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [widgets, setWidgets] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, widgetsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/analytics/dashboard-widgets'),
      ])

      setStats(statsRes.data.kpis)
      setWidgets(widgetsRes.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // Use mock data if API fails
      setStats({
        activeVehicles: 45,
        availableVehicles: 38,
        vehiclesInMaintenance: 8,
        activeTrips: 7,
        pendingTrips: 12,
        driversOnDuty: 35,
        fleetUtilization: 78,
        todayFuelCost: 125000.50,
        todayExpenses: 234000.75,
        maintenanceCost: 154200.00,
        totalOperationalCost: 456780.50,
      })
      setWidgets({
        upcomingLicenseExpiry: [
          { id: 1, name: 'Rajesh Kumar', licenseNumber: 'LIC-12345', licenseExpiry: new Date(Date.now() + 86400000 * 15), phone: '+91 98765 43210', daysUntilExpiry: 15 },
          { id: 2, name: 'Amit Sharma', licenseNumber: 'LIC-67890', licenseExpiry: new Date(Date.now() + 86400000 * 22), phone: '+91 98765 43211', daysUntilExpiry: 22 },
        ],
        vehiclesInShop: [
          { id: 1, registrationNumber: 'VH-006', name: 'Tata Prima', type: 'Truck' },
          { id: 2, registrationNumber: 'VH-007', name: 'Mahindra Bolero Pickup', type: 'Van' },
        ],
        activeTrips: [
          { id: 1, tripNumber: 'TRIP-001', vehicle: { registrationNumber: 'VH-001', name: 'Tata Prima' }, driver: { name: 'Rajesh Kumar', phone: '+91 98765 43210' }, status: 'DISPATCHED' },
          { id: 2, tripNumber: 'TRIP-002', vehicle: { registrationNumber: 'VH-002', name: 'Mahindra Bolero Pickup' }, driver: { name: 'Amit Sharma', phone: '+91 98765 43211' }, status: 'DISPATCHED' },
        ],
        recentExpenses: [
          { id: 1, expenseType: 'FUEL', amount: 45000.00, expenseDate: new Date(), description: 'Diesel refill', vehicle: { registrationNumber: 'VH-001', name: 'Tata Prima' } },
          { id: 2, expenseType: 'MAINTENANCE', amount: 12000.00, expenseDate: new Date(Date.now() - 86400000), description: 'Brake replacement', vehicle: { registrationNumber: 'VH-002', name: 'Mahindra Bolero Pickup' } },
        ],
        recentFuelLogs: [
          { id: 1, fuelLiters: 45.5, fuelCost: 4663.75, date: new Date(), vehicle: { registrationNumber: 'VH-001', name: 'Tata Prima' } },
          { id: 2, fuelLiters: 38.2, fuelCost: 3915.50, date: new Date(Date.now() - 86400000), vehicle: { registrationNumber: 'VH-002', name: 'Mahindra Bolero Pickup' } },
        ],
        maintenanceAlerts: [
          { id: 1, issue: 'Engine overheating', priority: 'high', scheduledDate: new Date(), vehicle: { registrationNumber: 'VH-006', name: 'Tata Prima' } },
          { id: 2, issue: 'Brake pad replacement', priority: 'urgent', scheduledDate: new Date(Date.now() - 86400000), vehicle: { registrationNumber: 'VH-007', name: 'Mahindra Bolero Pickup' } },
        ],
      })
    } finally {
      setLoading(false)
    }
  }

  // Chart data
  const vehicleStatusData = [
    { name: 'Active', value: stats?.activeVehicles || 45, color: '#10b981' },
    { name: 'Available', value: stats?.availableVehicles || 38, color: '#3b82f6' },
    { name: 'Maintenance', value: stats?.vehiclesInMaintenance || 8, color: '#f59e0b' },
  ]

  const tripStatusData = [
    { name: 'Active', value: stats?.activeTrips || 7, color: '#3b82f6' },
    { name: 'Pending', value: stats?.pendingTrips || 12, color: '#f59e0b' },
    { name: 'Completed', value: 15, color: '#10b981' },
  ]

  const monthlyRevenueData = [
    { month: 'Jan', revenue: 42000, expenses: 38000 },
    { month: 'Feb', revenue: 45000, expenses: 41000 },
    { month: 'Mar', revenue: 48000, expenses: 42000 },
    { month: 'Apr', revenue: 52000, expenses: 45000 },
    { month: 'May', revenue: 49000, expenses: 43000 },
    { month: 'Jun', revenue: 55000, expenses: 47000 },
  ]

  const fuelConsumptionData = [
    { week: 'Week 1', consumption: 1200 },
    { week: 'Week 2', consumption: 1350 },
    { week: 'Week 3', consumption: 1180 },
    { week: 'Week 4', consumption: 1420 },
  ]

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  const kpiCards = [
    {
      title: 'Active Vehicles',
      value: stats?.activeVehicles || 0,
      icon: Truck,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Available Vehicles',
      value: stats?.availableVehicles || 0,
      icon: Truck,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      title: 'Vehicles in Maintenance',
      value: stats?.vehiclesInMaintenance || 0,
      icon: Wrench,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
    },
    {
      title: 'Active Trips',
      value: stats?.activeTrips || 0,
      icon: Route,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      title: 'Pending Trips',
      value: stats?.pendingTrips || 0,
      icon: Calendar,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-600',
    },
    {
      title: 'Drivers On Duty',
      value: stats?.driversOnDuty || 0,
      icon: Users,
      color: 'bg-indigo-500',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600',
    },
    {
      title: 'Fleet Utilization',
      value: `${stats?.fleetUtilization || 0}%`,
      icon: TrendingUp,
      color: 'bg-teal-500',
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-600',
    },
    {
      title: "Today's Fuel Cost",
      value: `₹${stats?.todayFuelCost?.toFixed(2) || '0.00'}`,
      icon: Fuel,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
    },
    {
      title: "Today's Expenses",
      value: `₹${stats?.todayExpenses?.toFixed(2) || '0.00'}`,
      icon: IndianRupee,
      color: 'bg-pink-500',
      bgColor: 'bg-pink-50',
      textColor: 'text-pink-600',
    },
    {
      title: 'Maintenance Cost',
      value: `₹${stats?.maintenanceCost?.toFixed(2) || '0.00'}`,
      icon: Wrench,
      color: 'bg-amber-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      title: 'Total Operational Cost',
      value: `₹${stats?.totalOperationalCost?.toFixed(2) || '0.00'}`,
      icon: IndianRupee,
      color: 'bg-cyan-500',
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-600',
    },
  ]

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'in_progress':
        return 'bg-blue-100 text-blue-700'
      case 'completed':
        return 'bg-green-100 text-green-700'
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.title} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</p>
                </div>
                <div className={`${kpi.bgColor} p-3 rounded-lg`}>
                  <Icon size={20} className={kpi.textColor} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Vehicle Status Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={vehicleStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {vehicleStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Trip Status Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Trip Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={tripStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue vs Expenses */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 lg:col-span-2 xl:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue vs Expenses</h2>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyRevenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="expenses" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fuel Consumption Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Fuel Consumption (Liters)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={fuelConsumptionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="consumption" stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Data Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Trips */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Trips</h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Vehicle</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Driver</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Route</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {widgets?.activeTrips?.slice(0, 5).map((trip) => (
                  <tr key={trip.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-3 text-sm">{trip.vehicle.registrationNumber}</td>
                    <td className="py-3 px-3 text-sm">{trip.driver.name}</td>
                    <td className="py-3 px-3 text-sm">{trip.tripNumber}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        trip.status === 'DISPATCHED' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {trip.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Expenses</h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Type</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Amount</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Date</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">Description</th>
                </tr>
              </thead>
              <tbody>
                {widgets?.recentExpenses?.slice(0, 5).map((expense) => (
                  <tr key={expense.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-3 text-sm">{expense.expenseType}</td>
                    <td className="py-3 px-3 text-sm font-medium">₹{expense.amount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-sm">{formatDate(expense.expenseDate)}</td>
                    <td className="py-3 px-3 text-sm text-gray-600">{expense.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Alerts and Vehicles Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming License Expiry */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming License Expiry</h2>
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
              {widgets?.upcomingLicenseExpiry?.length || 0} expiring soon
            </span>
          </div>
          <div className="space-y-3">
            {widgets?.upcomingLicenseExpiry?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No licenses expiring soon</p>
            ) : (
              widgets.upcomingLicenseExpiry.slice(0, 5).map((driver) => (
                <div key={driver.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{driver.name}</p>
                    <p className="text-xs text-gray-600">{driver.licenseNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-yellow-700">{driver.daysUntilExpiry} days</p>
                    <p className="text-xs text-gray-600">{formatDate(driver.licenseExpiry)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Vehicles in Shop */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Vehicles in Shop</h2>
            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
              {widgets?.vehiclesInShop?.length || 0} in maintenance
            </span>
          </div>
          <div className="space-y-3">
            {widgets?.vehiclesInShop?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No vehicles in shop</p>
            ) : (
              widgets.vehiclesInShop.slice(0, 5).map((vehicle) => (
                <div key={vehicle.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <Wrench size={18} className="text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{vehicle.registrationNumber}</p>
                      <p className="text-xs text-gray-500">{vehicle.name} - {vehicle.type}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Additional Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Fuel Logs */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Fuel Logs</h2>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
              {widgets?.recentFuelLogs?.length || 0} entries
            </span>
          </div>
          <div className="space-y-3">
            {widgets?.recentFuelLogs?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No recent fuel logs</p>
            ) : (
              widgets.recentFuelLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Fuel size={18} className="text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{log.vehicle.registrationNumber}</p>
                      <p className="text-xs text-gray-500">{log.vehicle.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{log.fuelLiters.toFixed(1)}L</p>
                    <p className="text-xs text-gray-500">₹{log.fuelCost.toFixed(2)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Maintenance Alerts */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Maintenance Alerts</h2>
            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
              {widgets?.maintenanceAlerts?.length || 0} alerts
            </span>
          </div>
          <div className="space-y-3">
            {widgets?.maintenanceAlerts?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No maintenance alerts</p>
            ) : (
              widgets.maintenanceAlerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertCircle size={18} className="text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{alert.vehicle.registrationNumber}</p>
                      <p className="text-xs text-gray-500">{alert.issue}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      alert.priority === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {alert.priority}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
