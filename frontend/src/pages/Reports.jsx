import { useState, useEffect } from 'react'
import { 
  BarChart3, 
  Download, 
  Filter, 
  Calendar, 
  Truck, 
  Users, 
  MapPin, 
  IndianRupee,
  TrendingUp,
  Fuel,
  Wrench,
  FileText,
  ChevronDown,
  X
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
  Legend
} from 'recharts'
import api from '../services/api'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

const Reports = () => {
  const [activeTab, setActiveTab] = useState('analytics')
  const [analytics, setAnalytics] = useState(null)
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    vehicleId: '',
    driverId: '',
    vehicleType: '',
  })
  const [vehicles, setVehicles] = useState([])
  const [drivers, setDrivers] = useState([])

  useEffect(() => {
    fetchAnalytics()
    fetchVehicles()
    fetchDrivers()
  }, [filters])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.vehicleId) params.append('vehicleId', filters.vehicleId)

      const response = await api.get(`/analytics?${params.toString()}`)
      setAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehicles')
      setVehicles(response.data.vehicles || response.data)
    } catch (error) {
      console.error('Error fetching vehicles:', error)
    }
  }

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/drivers')
      setDrivers(response.data.drivers || response.data)
    } catch (error) {
      console.error('Error fetching drivers:', error)
    }
  }

  const fetchReport = async (reportType) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.vehicleId) params.append('vehicleId', filters.vehicleId)
      if (filters.driverId) params.append('driverId', filters.driverId)
      if (filters.vehicleType) params.append('vehicleType', filters.vehicleType)

      const response = await api.get(`/reports/${reportType}?${params.toString()}`)
      setReportData(response.data)
    } catch (error) {
      console.error('Error fetching report:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) return

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header]
        if (typeof value === 'object' && value !== null) {
          return JSON.stringify(value).replace(/"/g, '""')
        }
        return `"${value || ''}"`
      }).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}.csv`
    link.click()
  }

  const exportToPDF = () => {
    // Simple PDF export using window.print
    window.print()
  }

  if (loading && !analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading analytics...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">View comprehensive fleet analytics and reports</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter size={20} />
            Filters
          </button>
          <button
            onClick={() => {
              if (activeTab === 'analytics' && analytics) {
                exportToCSV([analytics.summary, ...analytics.vehicleROI], 'analytics')
              } else if (reportData) {
                exportToCSV(reportData.report, `${activeTab}-report`)
              }
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Download size={20} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Filters</h3>
            <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
              <select
                value={filters.vehicleId}
                onChange={(e) => setFilters({ ...filters, vehicleId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">All Vehicles</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} - {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Driver</label>
              <select
                value={filters.driverId}
                onChange={(e) => setFilters({ ...filters, driverId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">All Drivers</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'analytics'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <BarChart3 size={20} className="inline mr-2" />
          Analytics
        </button>
        <button
          onClick={() => {
            setActiveTab('vehicle')
            fetchReport('vehicles')
          }}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'vehicle'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Truck size={20} className="inline mr-2" />
          Vehicle Report
        </button>
        <button
          onClick={() => {
            setActiveTab('driver')
            fetchReport('drivers')
          }}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'driver'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Users size={20} className="inline mr-2" />
          Driver Report
        </button>
        <button
          onClick={() => {
            setActiveTab('trip')
            fetchReport('trips')
          }}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'trip'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <MapPin size={20} className="inline mr-2" />
          Trip Report
        </button>
        <button
          onClick={() => {
            setActiveTab('expense')
            fetchReport('expenses')
          }}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'expense'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <IndianRupee size={20} className="inline mr-2" />
          Expense Report
        </button>
        <button
          onClick={() => {
            setActiveTab('fuel')
            fetchReport('fuel')
          }}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'fuel'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Fuel size={20} className="inline mr-2" />
          Fuel Report
        </button>
        <button
          onClick={() => {
            setActiveTab('maintenance')
            fetchReport('maintenance')
          }}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'maintenance'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Wrench size={20} className="inline mr-2" />
          Maintenance Report
        </button>
      </div>

      {/* Analytics Tab */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Fleet Utilization</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {analytics.summary.fleetUtilization}%
                  </p>
                </div>
                <Truck className="text-blue-600" size={24} />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Fuel Efficiency</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {analytics.summary.fuelEfficiency} km/L
                  </p>
                </div>
                <Fuel className="text-green-600" size={24} />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    ₹{analytics.summary.totalRevenue.toLocaleString()}
                  </p>
                </div>
                <IndianRupee className="text-purple-600" size={24} />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Profit</p>
                  <p className={`text-2xl font-bold mt-1 ${analytics.summary.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{analytics.summary.totalProfit.toLocaleString()}
                  </p>
                </div>
                <TrendingUp className={analytics.summary.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'} size={24} />
              </div>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <p className="text-sm text-gray-600">Fuel Cost</p>
              <p className="text-xl font-bold text-gray-900 mt-1">
                ₹{analytics.summary.totalFuelCost.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <p className="text-sm text-gray-600">Maintenance Cost</p>
              <p className="text-xl font-bold text-gray-900 mt-1">
                ₹{analytics.summary.totalMaintenanceCost.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <p className="text-sm text-gray-600">Total Operational Cost</p>
              <p className="text-xl font-bold text-gray-900 mt-1">
                ₹{analytics.summary.totalOperationalCost.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trips</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="trips" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Fuel Cost Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="fuelCost" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Expense Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.expenseBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {analytics.expenseBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.vehiclePerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="registrationNumber" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="tripCount" fill="#3b82f6" name="Trips" />
                  <Bar dataKey="totalDistance" fill="#10b981" name="Distance (km)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Vehicle ROI Table */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle ROI</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Vehicle</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Revenue</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Operational Cost</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Acquisition Cost</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">ROI</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.vehicleROI.map((vehicle) => (
                    <tr key={vehicle.vehicleId} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium">{vehicle.registrationNumber}</div>
                        <div className="text-sm text-gray-500">{vehicle.name}</div>
                      </td>
                      <td className="py-3 px-4">₹{vehicle.revenue.toLocaleString()}</td>
                      <td className="py-3 px-4">₹{vehicle.operationalCost.toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold">₹{vehicle.acquisitionCost?.toLocaleString() || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          vehicle.roi >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {vehicle.roi.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Report Tabs */}
      {activeTab !== 'analytics' && reportData && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Report Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reportData.summary && Object.entries(reportData.summary).map(([key, value]) => (
                <div key={key} className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">
                    {typeof value === 'number' ? value.toLocaleString() : value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Report</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    {reportData.report && reportData.report.length > 0 && Object.keys(reportData.report[0]).map((key) => (
                      <th key={key} className="text-left py-3 px-4 font-semibold text-gray-700">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportData.report && reportData.report.map((item, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      {Object.values(item).map((value, i) => (
                        <td key={i} className="py-3 px-4">
                          {typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports
