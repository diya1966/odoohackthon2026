import prisma from '../config/database.js'

export const getAllTrips = async (req, res) => {
  try {
    const { 
      search, 
      status, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = 1,
      limit = 10 
    } = req.query

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const take = parseInt(limit)

    // Build where clause for filtering
    const where = {}
    
    if (search) {
      where.OR = [
        { tripNumber: { contains: search, mode: 'insensitive' } },
        { source: { contains: search, mode: 'insensitive' } },
        { destination: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.status = status
    }

    // Build orderBy clause for sorting
    const orderBy = {}
    orderBy[sortBy] = sortOrder

    const [trips, total] = await Promise.all([
      prisma.trip.findMany({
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
          driver: {
            select: {
              name: true,
              licenseNumber: true,
              phone: true,
            },
          },
        },
      }),
      prisma.trip.count({ where }),
    ])

    res.json({
      trips,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('Error fetching trips:', error)
    res.status(500).json({ error: 'Error fetching trips' })
  }
}

export const getTripById = async (req, res) => {
  try {
    const trip = await prisma.trip.findUnique({
      where: { id: req.params.id },
      include: {
        vehicle: true,
        driver: true,
      },
    })

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    res.json(trip)
  } catch (error) {
    console.error('Error fetching trip:', error)
    res.status(500).json({ error: 'Error fetching trip' })
  }
}

export const createTrip = async (req, res) => {
  try {
    const { tripNumber, vehicleId, driverId, cargoWeight, ...rest } = req.body

    // Check if trip number already exists
    const existingTrip = await prisma.trip.findUnique({
      where: { tripNumber },
    })

    if (existingTrip) {
      return res.status(400).json({ error: 'Trip number already exists' })
    }

    // Business rule: Check if vehicle is available
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    })

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    if (vehicle.status !== 'AVAILABLE') {
      return res.status(400).json({ error: 'Vehicle is not available. Current status: ' + vehicle.status })
    }

    // Business rule: Check if driver is available
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
    })

    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' })
    }

    if (driver.status !== 'AVAILABLE') {
      return res.status(400).json({ error: 'Driver is not available. Current status: ' + driver.status })
    }

    // Business rule: Check if driver license is valid
    const today = new Date()
    if (new Date(driver.licenseExpiry) < today) {
      return res.status(400).json({ error: 'Driver license has expired' })
    }

    // Business rule: Check if cargo weight exceeds vehicle capacity
    if (cargoWeight && vehicle.maxLoadCapacity && cargoWeight > vehicle.maxLoadCapacity) {
      return res.status(400).json({ 
        error: `Cargo weight (${cargoWeight}kg) exceeds vehicle capacity (${vehicle.maxLoadCapacity}kg)` 
      })
    }

    const trip = await prisma.trip.create({
      data: {
        tripNumber,
        vehicleId,
        driverId,
        cargoWeight,
        status: 'DRAFT',
        ...rest,
      },
    })

    res.status(201).json(trip)
  } catch (error) {
    console.error('Error creating trip:', error)
    res.status(500).json({ error: 'Error creating trip' })
  }
}

export const updateTrip = async (req, res) => {
  try {
    const { id } = req.params
    const { status, vehicleId, driverId, cargoWeight, ...rest } = req.body

    // Check if trip exists
    const existingTrip = await prisma.trip.findUnique({
      where: { id },
      include: {
        vehicle: true,
        driver: true,
      },
    })

    if (!existingTrip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    // Handle status changes with business rules
    if (status && status !== existingTrip.status) {
      if (status === 'DISPATCHED') {
        // Business rule: Dispatch changes vehicle → ON_TRIP, driver → ON_TRIP
        await prisma.$transaction([
          prisma.vehicle.update({
            where: { id: existingTrip.vehicleId },
            data: { status: 'ON_TRIP' },
          }),
          prisma.driver.update({
            where: { id: existingTrip.driverId },
            data: { status: 'ON_TRIP' },
          }),
        ])
      } else if (status === 'COMPLETED') {
        // Business rule: Complete changes vehicle → AVAILABLE, driver → AVAILABLE
        await prisma.$transaction([
          prisma.vehicle.update({
            where: { id: existingTrip.vehicleId },
            data: { status: 'AVAILABLE' },
          }),
          prisma.driver.update({
            where: { id: existingTrip.driverId },
            data: { status: 'AVAILABLE' },
          }),
        ])
      } else if (status === 'CANCELLED') {
        // Business rule: Cancel restores statuses automatically
        await prisma.$transaction([
          prisma.vehicle.update({
            where: { id: existingTrip.vehicleId },
            data: { status: 'AVAILABLE' },
          }),
          prisma.driver.update({
            where: { id: existingTrip.driverId },
            data: { status: 'AVAILABLE' },
          }),
        ])
      }
    }

    // Update trip
    const trip = await prisma.trip.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(vehicleId && { vehicleId }),
        ...(driverId && { driverId }),
        ...(cargoWeight !== undefined && { cargoWeight }),
        ...rest,
      },
    })

    res.json(trip)
  } catch (error) {
    console.error('Error updating trip:', error)
    res.status(500).json({ error: 'Error updating trip' })
  }
}

export const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params

    // Check if trip exists
    const trip = await prisma.trip.findUnique({
      where: { id },
    })

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    // Business rule: Cannot delete dispatched trips
    if (trip.status === 'DISPATCHED') {
      return res.status(400).json({ 
        error: 'Cannot delete dispatched trip. Cancel it first.' 
      })
    }

    await prisma.trip.delete({
      where: { id },
    })

    res.json({ message: 'Trip deleted successfully' })
  } catch (error) {
    console.error('Error deleting trip:', error)
    res.status(500).json({ error: 'Error deleting trip' })
  }
}
