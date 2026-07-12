import prisma from '../config/database.js'

export const getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, vehicleId } = req.query

    const dateFilter = {}
    if (startDate && endDate) {
      dateFilter.gte = new Date(startDate)
      dateFilter.lte = new Date(endDate)
    }

    const vehicleFilter = vehicleId ? { vehicleId } : {}

    // Get all vehicles
    const vehicles = await prisma.vehicle.findMany({
      where: vehicleId ? { id: vehicleId } : {},
    })

    // Get trips
    const trips = await prisma.trip.findMany({
      where: {
        ...vehicleFilter,
        ...(Object.keys(dateFilter).length > 0 && {
          startDate: dateFilter,
        }),
      },
      include: {
        vehicle: true,
      },
    })

    // Get fuel logs
    const fuelLogs = await prisma.fuelLog.findMany({
      where: {
        ...vehicleFilter,
        ...(Object.keys(dateFilter).length > 0 && {
          date: dateFilter,
        }),
      },
      include: {
        vehicle: true,
      },
    })

    // Get maintenance records
    const maintenance = await prisma.maintenance.findMany({
      where: {
        ...vehicleFilter,
        ...(Object.keys(dateFilter).length > 0 && {
          scheduledDate: dateFilter,
        }),
      },
      include: {
        vehicle: true,
      },
    })

    // Get expenses
    const expenses = await prisma.expense.findMany({
      where: {
        ...vehicleFilter,
        ...(Object.keys(dateFilter).length > 0 && {
          expenseDate: dateFilter,
        }),
      },
      include: {
        vehicle: true,
      },
    })

    // Calculate metrics
    const totalRevenue = trips.reduce((sum, trip) => sum + (trip.revenue || 0), 0)
    const totalFuelCost = fuelLogs.reduce((sum, log) => sum + log.fuelCost, 0)
    const totalFuelLiters = fuelLogs.reduce((sum, log) => sum + log.fuelLiters, 0)
    const totalMaintenanceCost = maintenance.reduce((sum, m) => sum + (m.cost || 0), 0)
    const totalExpenseCost = expenses.reduce((sum, e) => sum + e.amount, 0)
    const totalOperationalCost = totalFuelCost + totalMaintenanceCost + totalExpenseCost
    const totalProfit = totalRevenue - totalOperationalCost

    // Fleet utilization (trips / total vehicles)
    const activeVehicles = new Set(trips.map(t => t.vehicleId)).size
    const fleetUtilization = vehicles.length > 0 ? (activeVehicles / vehicles.length) * 100 : 0

    // Fuel efficiency (km per liter)
    const totalDistance = trips.reduce((sum, trip) => sum + trip.plannedDistance, 0)
    const fuelEfficiency = totalFuelLiters > 0 ? totalDistance / totalFuelLiters : 0

    // Vehicle ROI calculations
    const vehicleROI = vehicles.map(vehicle => {
      const vehicleTrips = trips.filter(t => t.vehicleId === vehicle.id)
      const vehicleFuelLogs = fuelLogs.filter(f => f.vehicleId === vehicle.id)
      const vehicleMaintenance = maintenance.filter(m => m.vehicleId === vehicle.id)
      const vehicleExpenses = expenses.filter(e => e.vehicleId === vehicle.id)

      const vehicleRevenue = vehicleTrips.reduce((sum, t) => sum + (t.revenue || 0), 0)
      const vehicleFuelCost = vehicleFuelLogs.reduce((sum, f) => sum + f.fuelCost, 0)
      const vehicleMaintenanceCost = vehicleMaintenance.reduce((sum, m) => sum + (m.cost || 0), 0)
      const vehicleExpenseCost = vehicleExpenses.reduce((sum, e) => sum + e.amount, 0)
      const vehicleOperationalCost = vehicleFuelCost + vehicleMaintenanceCost + vehicleExpenseCost
      const acquisitionCost = vehicle.acquisitionCost || 1

      const roi = ((vehicleRevenue - vehicleOperationalCost) / acquisitionCost) * 100

      return {
        vehicleId: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        name: vehicle.name,
        revenue: vehicleRevenue,
        operationalCost: vehicleOperationalCost,
        acquisitionCost,
        roi: Number(roi.toFixed(2)),
      }
    })

    // Monthly data for charts
    const monthlyData = {}
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    trips.forEach(trip => {
      const date = new Date(trip.startDate)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthLabel = months[date.getMonth()]

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthLabel,
          year: date.getFullYear(),
          monthKey,
          trips: 0,
          revenue: 0,
          fuelCost: 0,
          maintenanceCost: 0,
          distance: 0,
        }
      }

      monthlyData[monthKey].trips += 1
      monthlyData[monthKey].revenue += trip.revenue || 0
      monthlyData[monthKey].distance += trip.plannedDistance || 0
    })

    fuelLogs.forEach(log => {
      const date = new Date(log.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

      if (!monthlyData[monthKey]) {
        const monthLabel = months[date.getMonth()]
        monthlyData[monthKey] = {
          month: monthLabel,
          year: date.getFullYear(),
          monthKey,
          trips: 0,
          revenue: 0,
          fuelCost: 0,
          maintenanceCost: 0,
          distance: 0,
        }
      }

      monthlyData[monthKey].fuelCost += log.fuelCost
    })

    maintenance.forEach(m => {
      const date = new Date(m.scheduledDate)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

      if (!monthlyData[monthKey]) {
        const monthLabel = months[date.getMonth()]
        monthlyData[monthKey] = {
          month: monthLabel,
          year: date.getFullYear(),
          monthKey,
          trips: 0,
          revenue: 0,
          fuelCost: 0,
          maintenanceCost: 0,
          distance: 0,
        }
      }

      monthlyData[monthKey].maintenanceCost += m.cost || 0
    })

    const monthlyChartData = Object.values(monthlyData)
      .sort((a, b) => b.monthKey.localeCompare(a.monthKey))
      .slice(0, 12)
      .map(data => ({
        ...data,
        revenue: Number(data.revenue.toFixed(2)),
        fuelCost: Number(data.fuelCost.toFixed(2)),
        maintenanceCost: Number(data.maintenanceCost.toFixed(2)),
        distance: Number(data.distance.toFixed(2)),
      }))

    // Expense breakdown
    const expenseBreakdown = expenses.reduce((acc, expense) => {
      if (!acc[expense.expenseType]) {
        acc[expense.expenseType] = 0
      }
      acc[expense.expenseType] += expense.amount
      return acc
    }, {})

    const expenseBreakdownData = Object.entries(expenseBreakdown).map(([type, amount]) => ({
      type: type.toLowerCase().replace('_', ' '),
      value: Number(amount.toFixed(2)),
    }))

    // Vehicle performance data
    const vehiclePerformance = vehicles.map(vehicle => {
      const vehicleTrips = trips.filter(t => t.vehicleId === vehicle.id)
      const vehicleFuelLogs = fuelLogs.filter(f => f.vehicleId === vehicle.id)

      const tripCount = vehicleTrips.length
      const totalDistance = vehicleTrips.reduce((sum, t) => sum + t.plannedDistance, 0)
      const totalFuel = vehicleFuelLogs.reduce((sum, f) => sum + f.fuelLiters, 0)
      const fuelEfficiency = totalFuel > 0 ? totalDistance / totalFuel : 0

      return {
        vehicleId: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        name: vehicle.name,
        type: vehicle.type,
        tripCount,
        totalDistance: Number(totalDistance.toFixed(2)),
        fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
      }
    })

    res.json({
      summary: {
        fleetUtilization: Number(fleetUtilization.toFixed(2)),
        fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
        totalFuelCost: Number(totalFuelCost.toFixed(2)),
        totalMaintenanceCost: Number(totalMaintenanceCost.toFixed(2)),
        totalOperationalCost: Number(totalOperationalCost.toFixed(2)),
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalProfit: Number(totalProfit.toFixed(2)),
        totalVehicles: vehicles.length,
        totalTrips: trips.length,
        totalFuelLiters: Number(totalFuelLiters.toFixed(2)),
      },
      vehicleROI,
      monthlyData: monthlyChartData,
      expenseBreakdown: expenseBreakdownData,
      vehiclePerformance,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    res.status(500).json({ error: 'Error fetching analytics' })
  }
}

export const getDashboardWidgets = async (req, res) => {
  try {
    const today = new Date()
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)

    // Upcoming license expiries
    const driversWithExpiringLicenses = await prisma.driver.findMany({
      where: {
        licenseExpiry: {
          lte: thirtyDaysFromNow,
          gte: today,
        },
      },
      select: {
        id: true,
        name: true,
        licenseNumber: true,
        licenseExpiry: true,
      },
    })

    // Vehicles in shop
    const vehiclesInShop = await prisma.vehicle.findMany({
      where: {
        status: 'IN_SHOP',
      },
      select: {
        id: true,
        registrationNumber: true,
        name: true,
        type: true,
      },
    })

    // Active trips
    const activeTrips = await prisma.trip.findMany({
      where: {
        status: 'DISPATCHED',
      },
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
          },
        },
        driver: {
          select: {
            name: true,
            phone: true,
          },
        },
      },
      take: 5,
    })

    // Recent expenses
    const recentExpenses = await prisma.expense.findMany({
      where: {
        expenseDate: {
          gte: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
          },
        },
      },
      orderBy: {
        expenseDate: 'desc',
      },
      take: 5,
    })

    // Recent fuel logs
    const recentFuelLogs = await prisma.fuelLog.findMany({
      where: {
        date: {
          gte: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
      take: 5,
    })

    // Maintenance alerts (overdue or high priority)
    const maintenanceAlerts = await prisma.maintenance.findMany({
      where: {
        status: 'OPEN',
        OR: [
          {
            scheduledDate: {
              lt: today,
            },
          },
          {
            priority: {
              in: ['high', 'urgent'],
            },
          },
        ],
      },
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
          },
        },
      },
      take: 5,
    })

    res.json({
      upcomingLicenseExpiry: driversWithExpiringLicenses.map(d => ({
        ...d,
        daysUntilExpiry: Math.ceil((new Date(d.licenseExpiry) - today) / (1000 * 60 * 60 * 24)),
      })),
      vehiclesInShop,
      activeTrips,
      recentExpenses,
      recentFuelLogs,
      maintenanceAlerts,
    })
  } catch (error) {
    console.error('Error fetching dashboard widgets:', error)
    res.status(500).json({ error: 'Error fetching dashboard widgets' })
  }
}
