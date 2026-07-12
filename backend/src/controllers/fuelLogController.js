import prisma from '../config/database.js'

export const getAllFuelLogs = async (req, res) => {
  try {
    const { 
      search, 
      vehicleId,
      sortBy = 'date', 
      sortOrder = 'desc',
      page = 1,
      limit = 10 
    } = req.query

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const take = parseInt(limit)

    const where = {}
    
    if (search) {
      where.OR = [
        { vehicle: { registrationNumber: { contains: search, mode: 'insensitive' } } },
        { vehicle: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (vehicleId) {
      where.vehicleId = vehicleId
    }

    const orderBy = {}
    orderBy[sortBy] = sortOrder

    const [fuelLogs, total] = await Promise.all([
      prisma.fuelLog.findMany({
        where,
        orderBy,
        skip,
        take,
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
            },
          },
        },
      }),
      prisma.fuelLog.count({ where }),
    ])

    // Calculate fuel efficiency for each log
    const fuelLogsWithEfficiency = fuelLogs.map(log => {
      const fuelEfficiency = log.fuelLiters > 0 
        ? (log.trip?.plannedDistance || 0) / log.fuelLiters 
        : 0
      return {
        ...log,
        fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
        distancePerLiter: Number(fuelEfficiency.toFixed(2)),
      }
    })

    res.json({
      fuelLogs: fuelLogsWithEfficiency,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('Error fetching fuel logs:', error)
    res.status(500).json({ error: 'Error fetching fuel logs' })
  }
}

export const getFuelLogById = async (req, res) => {
  try {
    const fuelLog = await prisma.fuelLog.findUnique({
      where: { id: req.params.id },
      include: {
        vehicle: true,
        trip: true,
      },
    })

    if (!fuelLog) {
      return res.status(404).json({ error: 'Fuel log not found' })
    }

    const fuelEfficiency = fuelLog.fuelLiters > 0 
      ? (fuelLog.trip?.plannedDistance || 0) / fuelLog.fuelLiters 
      : 0

    res.json({
      ...fuelLog,
      fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
      distancePerLiter: Number(fuelEfficiency.toFixed(2)),
    })
  } catch (error) {
    console.error('Error fetching fuel log:', error)
    res.status(500).json({ error: 'Error fetching fuel log' })
  }
}

export const createFuelLog = async (req, res) => {
  try {
    const { vehicleId, tripId, fuelLiters, fuelCost, ...rest } = req.body

    // Check if vehicle exists
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    })

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    // If tripId is provided, check if trip exists
    if (tripId) {
      const trip = await prisma.trip.findUnique({
        where: { id: tripId },
      })

      if (!trip) {
        return res.status(404).json({ error: 'Trip not found' })
      }
    }

    // Calculate fuel price per liter
    const fuelPricePerLiter = fuelLiters > 0 ? fuelCost / fuelLiters : 0

    const fuelLog = await prisma.fuelLog.create({
      data: {
        vehicleId,
        tripId,
        fuelLiters: Number(fuelLiters),
        fuelCost: Number(fuelCost),
        fuelPricePerLiter: Number(fuelPricePerLiter.toFixed(2)),
        ...rest,
      },
    })

    // Update vehicle odometer if provided
    if (rest.odometer) {
      await prisma.vehicle.update({
        where: { id: vehicleId },
        data: { currentOdometer: rest.odometer },
      })
    }

    res.status(201).json(fuelLog)
  } catch (error) {
    console.error('Error creating fuel log:', error)
    res.status(500).json({ error: 'Error creating fuel log' })
  }
}

export const updateFuelLog = async (req, res) => {
  try {
    const { id } = req.params
    const { fuelLiters, fuelCost, odometer, ...rest } = req.body

    // Check if fuel log exists
    const existingFuelLog = await prisma.fuelLog.findUnique({
      where: { id },
    })

    if (!existingFuelLog) {
      return res.status(404).json({ error: 'Fuel log not found' })
    }

    // Recalculate fuel price per liter if fuel data changed
    let fuelPricePerLiter = existingFuelLog.fuelPricePerLiter
    if (fuelLiters && fuelCost) {
      fuelPricePerLiter = fuelCost / fuelLiters
    }

    const fuelLog = await prisma.fuelLog.update({
      where: { id },
      data: {
        ...(fuelLiters && { fuelLiters: Number(fuelLiters) }),
        ...(fuelCost && { fuelCost: Number(fuelCost) }),
        fuelPricePerLiter: Number(fuelPricePerLiter.toFixed(2)),
        ...(odometer && { odometer: Number(odometer) }),
        ...rest,
      },
    })

    // Update vehicle odometer if provided
    if (odometer) {
      await prisma.vehicle.update({
        where: { id: existingFuelLog.vehicleId },
        data: { currentOdometer: Number(odometer) },
      })
    }

    res.json(fuelLog)
  } catch (error) {
    console.error('Error updating fuel log:', error)
    res.status(500).json({ error: 'Error updating fuel log' })
  }
}

export const deleteFuelLog = async (req, res) => {
  try {
    const { id } = req.params

    const fuelLog = await prisma.fuelLog.findUnique({
      where: { id },
    })

    if (!fuelLog) {
      return res.status(404).json({ error: 'Fuel log not found' })
    }

    await prisma.fuelLog.delete({
      where: { id },
    })

    res.json({ message: 'Fuel log deleted successfully' })
  } catch (error) {
    console.error('Error deleting fuel log:', error)
    res.status(500).json({ error: 'Error deleting fuel log' })
  }
}

export const getFuelStats = async (req, res) => {
  try {
    const { vehicleId, startDate, endDate } = req.query

    const where = {}
    if (vehicleId) where.vehicleId = vehicleId
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    const fuelLogs = await prisma.fuelLog.findMany({
      where,
      include: {
        vehicle: true,
      },
    })

    const totalFuelCost = fuelLogs.reduce((sum, log) => sum + log.fuelCost, 0)
    const totalFuelLiters = fuelLogs.reduce((sum, log) => sum + log.fuelLiters, 0)
    const avgFuelPrice = totalFuelLiters > 0 ? totalFuelCost / totalFuelLiters : 0

    res.json({
      totalFuelCost: Number(totalFuelCost.toFixed(2)),
      totalFuelLiters: Number(totalFuelLiters.toFixed(2)),
      avgFuelPrice: Number(avgFuelPrice.toFixed(2)),
      totalLogs: fuelLogs.length,
    })
  } catch (error) {
    console.error('Error fetching fuel stats:', error)
    res.status(500).json({ error: 'Error fetching fuel stats' })
  }
}
