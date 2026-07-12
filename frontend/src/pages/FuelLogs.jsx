import { useState, useEffect } from 'react'
import { 
  Fuel, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  ChevronUp, 
  ChevronDown,
  X,
  Truck,
  MapPin,
  Gauge
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api from '../services/api'

const fuelLogSchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle is required'),
  tripId: z.string().optional(),
  fuelLiters: z.number().positive('Fuel liters must be positive'),
  fuelCost: z.number().positive('Fuel cost must be positive'),
  date: z.string().min(1, 'Date is required'),
  odometer: z.number().min(0, 'Odometer cannot be negative'),
})

const FuelLogs = () => {
  const [fuelLogs, setFuelLogs] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingLog, setEditingLog] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [vehicleFilter, setVehicleFilter] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0, limit: 10 })
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(fuelLogSchema),
  })

  useEffect(() => {
    fetchFuelLogs()
    fetchVehicles()
    fetchTrips()
  }, [searchTerm, vehicleFilter, sortBy, sortOrder, currentPage])

  const fetchFuelLogs = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage,
        limit: pagination.limit,
        sortBy,
        sortOrder,
      })

      if (searchTerm) params.append('search', searchTerm)
      if (vehicleFilter) params.append('vehicleId', vehicleFilter)

      const response = await api.get(`/fuel-logs?${params.toString()}`)
      setFuelLogs(response.data.fuelLogs)
      setPagination(response.data.pagination)
    } catch (error) {
      console.error('Error fetching fuel logs:', error)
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

  const fetchTrips = async () => {
    try {
      const response = await api.get('/trips')
      setTrips(response.data.trips || response.data)
    } catch (error) {
      console.error('Error fetching trips:', error)
    }
  }

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        fuelLiters: Number(data.fuelLiters),
        fuelCost: Number(data.fuelCost),
        date: new Date(data.date).toISOString(),
        odometer: Number(data.odometer),
      }

      if (editingLog) {
        await api.put(`/fuel-logs/${editingLog.id}`, payload)
      } else {
        await api.post('/fuel-logs', payload)
      }

      setShowModal(false)
      setEditingLog(null)
      reset()
      fetchFuelLogs()
      fetchVehicles()
    } catch (error) {
      console.error('Error saving fuel log:', error)
      alert(error.response?.data?.error || 'Error saving fuel log')
    }
  }

  const handleEdit = (log) => {
    setEditingLog(log)
    reset({
      ...log,
      fuelLiters: log.fuelLiters || '',
      fuelCost: log.fuelCost || '',
      date: log.date ? new Date(log.date).toISOString().split('T')[0] : '',
      odometer: log.odometer || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (logId) => {
    try {
      await api.delete(`/fuel-logs/${logId}`)
      setDeleteConfirm(null)
      fetchFuelLogs()
    } catch (error) {
      console.error('Error deleting fuel log:', error)
      alert(error.response?.data?.error || 'Error deleting fuel log')
    }
  }

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fuel Logs</h1>
          <p className="text-gray-600 mt-1">Track fuel consumption and costs</p>
        </div>
        <button
          onClick={() => {
            setEditingLog(null)
            reset()
            setShowModal(true)
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Add Fuel Log
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by vehicle..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={vehicleFilter}
              onChange={(e) => {
                setVehicleFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">All Vehicles</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber} - {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th 
                  className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-1">
                    Date
                    {sortBy === 'date' && (
                      sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </div>
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Vehicle</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Trip</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Fuel Liters</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Fuel Cost</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Price/L</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Odometer</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Efficiency</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-gray-500">
                    Loading fuel logs...
                  </td>
                </tr>
              ) : fuelLogs.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-gray-500">
                    No fuel logs found
                  </td>
                </tr>
              ) : (
                fuelLogs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm">
                      {new Date(log.date).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Truck size={16} className="text-gray-400" />
                        <span>{log.vehicle?.registrationNumber || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {log.trip ? (
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-gray-400" />
                          <span>{log.trip.tripNumber}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-medium">{log.fuelLiters.toFixed(2)} L</td>
                    <td className="py-4 px-4">₹{log.fuelCost.toFixed(2)}</td>
                    <td className="py-4 px-4">₹{log.fuelPricePerLiter.toFixed(2)}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Gauge size={16} className="text-gray-400" />
                        <span>{log.odometer.toLocaleString()} km</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                        {log.fuelEfficiency || 0} km/L
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(log)}
                          className="text-blue-600 hover:text-blue-700 p-1 hover:bg-blue-50 rounded"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(log)}
                          className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Showing {((currentPage - 1) * pagination.limit) + 1} to {Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} logs
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = Math.max(1, currentPage - 2) + i
                if (pageNum > pagination.totalPages) return null
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 border rounded ${currentPage === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-50'}`}
                  >
                    {pageNum}
                  </button>
                )
              })}
              <button
                onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                disabled={currentPage === pagination.totalPages}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingLog ? 'Edit Fuel Log' : 'Add Fuel Log'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false)
                    setEditingLog(null)
                    reset()
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vehicle *
                  </label>
                  <select
                    {...register('vehicleId')}
                    disabled={!!editingLog}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                  >
                    <option value="">Select vehicle</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.registrationNumber} - {v.name}
                      </option>
                    ))}
                  </select>
                  {errors.vehicleId && (
                    <p className="text-red-500 text-sm mt-1">{errors.vehicleId.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trip (Optional)
                  </label>
                  <select
                    {...register('tripId')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">No trip</option>
                    {trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.tripNumber} - {t.source} to {t.destination}
                      </option>
                    ))}
                  </select>
                  {errors.tripId && (
                    <p className="text-red-500 text-sm mt-1">{errors.tripId.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fuel Liters *
                  </label>
                  <input
                    {...register('fuelLiters')}
                    type="number"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g., 45.5"
                  />
                  {errors.fuelLiters && (
                    <p className="text-red-500 text-sm mt-1">{errors.fuelLiters.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fuel Cost (₹) *
                  </label>
                  <input
                    {...register('fuelCost')}
                    type="number"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g., 65.50"
                  />
                  {errors.fuelCost && (
                    <p className="text-red-500 text-sm mt-1">{errors.fuelCost.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    {...register('date')}
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  {errors.date && (
                    <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Odometer (km) *
                  </label>
                  <input
                    {...register('odometer')}
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g., 52500"
                  />
                  {errors.odometer && (
                    <p className="text-red-500 text-sm mt-1">{errors.odometer.message}</p>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setEditingLog(null)
                    reset()
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Saving...' : editingLog ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Delete Fuel Log</h2>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this fuel log? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm.id)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FuelLogs
