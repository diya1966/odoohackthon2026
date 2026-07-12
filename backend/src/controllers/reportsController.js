import prisma from '../config/database.js'

export const generateVehicleReport = async (req, res) => {
  try {
    const { startDate, endDate, vehicleId, vehicleType } = req.query

    const where = {}
    if (vehicleId) where.id = vehicleId
    if (vehicleType) where.type = vehicleType

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        trips: {
          where: startDate && endDate ? {
            startDate: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          } : undefined,
          select: {
            id: true,
            tripNumber: true,
            status: true,
            revenue: true,
            plannedDistance: true,
            startDate: true,
          },
        },
        maintenance: {
          where: startDate && endDate ? {
            scheduledDate: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          } : undefined,
          select: {
            id: true,
            issue: true,
            cost: true,
            status: true,
            scheduledDate: true,
          },
        },
        fuelLogs: {
          where: startDate && endDate ? {
            date: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          } : undefined,
          select: {
            id: true,
            fuelLiters: true,
            fuelCost: true,
            date: true,
          },
        },
        expenses: {
          where: startDate && endDate ? {
            expenseDate: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          } : undefined,
          select: {
            id: true,
            expenseType: true,
            amount: true,
            expenseDate: true,
          },
        },
      },
    })

    const report = vehicles.map(vehicle => {
      const totalTrips = vehicle.trips.length
      const totalRevenue = vehicle.trips.reduce((sum, t) => sum + (t.revenue || 0), 0)
      const totalDistance = vehicle.trips.reduce((sum, t) => sum + t.plannedDistance, 0)
      const totalFuelCost = vehicle.fuelLogs.reduce((sum, f) => sum + f.fuelCost, 0)
      const totalFuelLiters = vehicle.fuelLogs.reduce((sum, f) => sum + f.fuelLiters, 0)
      const totalMaintenanceCost = vehicle.maintenance.reduce((sum, m) => sum + (m.cost || 0), 0)
      const totalExpenseCost = vehicle.expenses.reduce((sum, e) => sum + e.amount, 0)
      const totalOperationalCost = totalFuelCost + totalMaintenanceCost + totalExpenseCost
      const fuelEfficiency = totalFuelLiters > 0 ? totalDistance / totalFuelLiters : 0

      return {
        vehicle: {
          id: vehicle.id,
          registrationNumber: vehicle.registrationNumber,
          name: vehicle.name,
          type: vehicle.type,
          model: vehicle.model,
          status: vehicle.status,
          currentOdometer: vehicle.currentOdometer,
          acquisitionCost: vehicle.acquisitionCost,
        },
        metrics: {
          totalTrips,
          totalRevenue: Number(totalRevenue.toFixed(2)),
          totalDistance: Number(totalDistance.toFixed(2)),
          totalFuelCost: Number(totalFuelCost.toFixed(2)),
          totalFuelLiters: Number(totalFuelLiters.toFixed(2)),
          totalMaintenanceCost: Number(totalMaintenanceCost.toFixed(2)),
          totalExpenseCost: Number(totalExpenseCost.toFixed(2)),
          totalOperationalCost: Number(totalOperationalCost.toFixed(2)),
          fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
          profit: Number((totalRevenue - totalOperationalCost).toFixed(2)),
        },
        trips: vehicle.trips,
        maintenance: vehicle.maintenance,
        fuelLogs: vehicle.fuelLogs,
        expenses: vehicle.expenses,
      }
    })

    res.json({ report, totalVehicles: report.length })
  } catch (error) {
    console.error('Error generating vehicle report:', error)
    res.status(500).json({ error: 'Error generating vehicle report' })
  }
}

export const generateDriverReport = async (req, res) => {
  try {
    const { startDate, endDate, driverId } = req.query

    const where = {}
    if (driverId) where.id = driverId

    const drivers = await prisma.driver.findMany({
      where,
      include: {
        trips: {
          where: startDate && endDate ? {
            startDate: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          } : undefined,
          include: {
            vehicle: {
              select: {
                registrationNumber: true,
                name: true,
              },
            },
          },
        },
      },
    })

    const report = drivers.map(driver => {
      const totalTrips = driver.trips.length
      const totalRevenue = driver.trips.reduce((sum, t) => sum + (t.revenue || 0), 0)
      const totalDistance = driver.trips.reduce((sum, t) => sum + t.plannedDistance, 0)
      const completedTrips = driver.trips.filter(t => t.status === 'COMPLETED').length

      return {
        driver: {
          id: driver.id,
          name: driver.name,
          licenseNumber: driver.licenseNumber,
          licenseCategory: driver.licenseCategory,
          licenseExpiry: driver.licenseExpiry,
          phone: driver.phone,
          email: driver.email,
          safetyScore: driver.safetyScore,
          status: driver.status,
        },
        metrics: {
          totalTrips,
          completedTrips,
          completionRate: totalTrips > 0 ? (completedTrips / totalTrips) * 100 : 0,
          totalRevenue: Number(totalRevenue.toFixed(2)),
          totalDistance: Number(totalDistance.toFixed(2)),
          avgDistancePerTrip: totalTrips > 0 ? Number((totalDistance / totalTrips).toFixed(2)) : 0,
        },
        trips: driver.trips,
      }
    })

    res.json({ report, totalDrivers: report.length })
  } catch (error) {
    console.error('Error generating driver report:', error)
    res.status(500).json({ error: 'Error generating driver report' })
  }
}

export const generateTripReport = async (req, res) => {
  try {
    const { startDate, endDate, vehicleId, driverId, status } = req.query

    const where = {}
    if (startDate && endDate) {
      where.startDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }
    if (vehicleId) where.vehicleId = vehicleId
    if (driverId) where.driverId = driverId
    if (status) where.status = status

    const trips = await prisma.trip.findMany({
      where,
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
            type: true,
          },
        },
        driver: {
          select: {
            name: true,
            licenseNumber: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    })

    const summary = {
      totalTrips: trips.length,
      totalRevenue: trips.reduce((sum, t) => sum + (t.revenue || 0), 0),
      totalDistance: trips.reduce((sum, t) => sum + t.plannedDistance, 0),
      totalCargo: trips.reduce((sum, t) => sum + (t.cargoWeight || 0), 0),
      totalFuelUsed: trips.reduce((sum, t) => sum + (t.fuelUsed || 0), 0),
      completedTrips: trips.filter(t => t.status === 'COMPLETED').length,
      dispatchedTrips: trips.filter(t => t.status === 'DISPATCHED').length,
      cancelledTrips: trips.filter(t => t.status === 'CANCELLED').length,
    }

    res.json({
      report: trips.map(trip => ({
        ...trip,
        revenue: trip.revenue ? Number(trip.revenue.toFixed(2)) : null,
        plannedDistance: Number(trip.plannedDistance.toFixed(2)),
      })),
      summary: {
        ...summary,
        totalRevenue: Number(summary.totalRevenue.toFixed(2)),
        totalDistance: Number(summary.totalDistance.toFixed(2)),
        totalCargo: Number(summary.totalCargo.toFixed(2)),
        totalFuelUsed: Number(summary.totalFuelUsed.toFixed(2)),
        completionRate: summary.totalTrips > 0 ? (summary.completedTrips / summary.totalTrips) * 100 : 0,
      },
    })
  } catch (error) {
    console.error('Error generating trip report:', error)
    res.status(500).json({ error: 'Error generating trip report' })
  }
}

export const generateExpenseReport = async (req, res) => {
  try {
    const { startDate, endDate, vehicleId, expenseType } = req.query

    const where = {}
    if (startDate && endDate) {
      where.expenseDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }
    if (vehicleId) where.vehicleId = vehicleId
    if (expenseType) where.expenseType = expenseType

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
            type: true,
          },
        },
      },
      orderBy: {
        expenseDate: 'desc',
      },
    })

    const summary = {
      totalExpenses: expenses.length,
      totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
      byType: expenses.reduce((acc, e) => {
        if (!acc[e.expenseType]) acc[e.expenseType] = 0
        acc[e.expenseType] += e.amount
        return acc
      }, {}),
    }

    res.json({
      report: expenses.map(expense => ({
        ...expense,
        amount: Number(expense.amount.toFixed(2)),
      })),
      summary: {
        ...summary,
        totalAmount: Number(summary.totalAmount.toFixed(2)),
        byType: Object.fromEntries(
          Object.entries(summary.byType).map(([k, v]) => [k, Number(v.toFixed(2))])
        ),
      },
    })
  } catch (error) {
    console.error('Error generating expense report:', error)
    res.status(500).json({ error: 'Error generating expense report' })
  }
}

export const generateFuelReport = async (req, res) => {
  try {
    const { startDate, endDate, vehicleId } = req.query

    const where = {}
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }
    if (vehicleId) where.vehicleId = vehicleId

    const fuelLogs = await prisma.fuelLog.findMany({
      where,
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
            type: true,
          },
        },
        trip: {
          select: {
            tripNumber: true,
            source: true,
            destination: true,
            plannedDistance: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    })

    const summary = {
      totalLogs: fuelLogs.length,
      totalFuelLiters: fuelLogs.reduce((sum, f) => sum + f.fuelLiters, 0),
      totalFuelCost: fuelLogs.reduce((sum, f) => sum + f.fuelCost, 0),
      avgFuelPrice: fuelLogs.length > 0 
        ? fuelLogs.reduce((sum, f) => sum + f.fuelCost, 0) / fuelLogs.reduce((sum, f) => sum + f.fuelLiters, 0)
        : 0,
      totalDistance: fuelLogs.reduce((sum, f) => sum + (f.trip?.plannedDistance || 0), 0),
    }

    const fuelEfficiency = summary.totalFuelLiters > 0 
      ? summary.totalDistance / summary.totalFuelLiters 
      : 0

    res.json({
      report: fuelLogs.map(log => ({
        ...log,
        fuelLiters: Number(log.fuelLiters.toFixed(2)),
        fuelCost: Number(log.fuelCost.toFixed(2)),
        fuelPricePerLiter: Number(log.fuelPricePerLiter.toFixed(2)),
        fuelEfficiency: log.trip && log.fuelLiters > 0 
          ? Number((log.trip.plannedDistance / log.fuelLiters).toFixed(2))
          : null,
      })),
      summary: {
        ...summary,
        totalFuelLiters: Number(summary.totalFuelLiters.toFixed(2)),
        totalFuelCost: Number(summary.totalFuelCost.toFixed(2)),
        avgFuelPrice: Number(summary.avgFuelPrice.toFixed(2)),
        totalDistance: Number(summary.totalDistance.toFixed(2)),
        fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
      },
    })
  } catch (error) {
    console.error('Error generating fuel report:', error)
    res.status(500).json({ error: 'Error generating fuel report' })
  }
}

export const generateMaintenanceReport = async (req, res) => {
  try {
    const { startDate, endDate, vehicleId, status, priority } = req.query

    const where = {}
    if (startDate && endDate) {
      where.scheduledDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }
    if (vehicleId) where.vehicleId = vehicleId
    if (status) where.status = status
    if (priority) where.priority = priority

    const maintenance = await prisma.maintenance.findMany({
      where,
      include: {
        vehicle: {
          select: {
            registrationNumber: true,
            name: true,
            type: true,
          },
        },
      },
      orderBy: {
        scheduledDate: 'desc',
      },
    })

    const summary = {
      totalRecords: maintenance.length,
      totalCost: maintenance.reduce((sum, m) => sum + (m.cost || 0), 0),
      completedRecords: maintenance.filter(m => m.status === 'COMPLETED').length,
      openRecords: maintenance.filter(m => m.status === 'OPEN').length,
      byPriority: maintenance.reduce((acc, m) => {
        if (!acc[m.priority]) acc[m.priority] = 0
        acc[m.priority] += 1
        return acc
      }, {}),
    }

    res.json({
      report: maintenance.map(m => ({
        ...m,
        cost: m.cost ? Number(m.cost.toFixed(2)) : null,
      })),
      summary: {
        ...summary,
        totalCost: Number(summary.totalCost.toFixed(2)),
      },
    })
  } catch (error) {
    console.error('Error generating maintenance report:', error)
    res.status(500).json({ error: 'Error generating maintenance report' })
  }
}
