import prisma from '../config/database.js'

export const getAllVehicles = async (req, res) => {
  try {
    const { 
      search, 
      status, 
      type, 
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
        { registrationNumber: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (type) {
      where.type = type
    }

    // Build orderBy clause for sorting
    const orderBy = {}
    orderBy[sortBy] = sortOrder

    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        orderBy,
        skip,
        take,
      }),
      prisma.vehicle.count({ where }),
    ])

    res.json({
      vehicles,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('Error fetching vehicles:', error)
    res.status(500).json({ error: 'Error fetching vehicles' })
  }
}

export const getVehicleById = async (req, res) => {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: req.params.id },
      include: {
        trips: {
          take: 5,
          orderBy: { startDate: 'desc' },
        },
        maintenance: {
          take: 5,
          orderBy: { scheduledDate: 'desc' },
        },
      },
    })

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    res.json(vehicle)
  } catch (error) {
    console.error('Error fetching vehicle:', error)
    res.status(500).json({ error: 'Error fetching vehicle' })
  }
}

export const createVehicle = async (req, res) => {
  try {
    const { registrationNumber, status, ...rest } = req.body

    // Check if registration number already exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { registrationNumber },
    })

    if (existingVehicle) {
      return res.status(400).json({ error: 'Registration number already exists' })
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        registrationNumber,
        status: status || 'AVAILABLE',
        ...rest,
      },
    })

    res.status(201).json(vehicle)
  } catch (error) {
    console.error('Error creating vehicle:', error)
    res.status(500).json({ error: 'Error creating vehicle' })
  }
}

export const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params
    const { registrationNumber, status, ...rest } = req.body

    // Check if vehicle exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id },
    })

    if (!existingVehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    // Check if new registration number conflicts with another vehicle
    if (registrationNumber && registrationNumber !== existingVehicle.registrationNumber) {
      const conflictingVehicle = await prisma.vehicle.findUnique({
        where: { registrationNumber },
      })

      if (conflictingVehicle) {
        return res.status(400).json({ error: 'Registration number already exists' })
      }
    }

    // Business rule: Check if vehicle has active trips when changing status to RETIRED or IN_SHOP
    if ((status === 'RETIRED' || status === 'IN_SHOP') && status !== existingVehicle.status) {
      const activeTrips = await prisma.trip.count({
        where: {
          vehicleId: id,
          status: 'in_progress',
        },
      })

      if (activeTrips > 0) {
        return res.status(400).json({ 
          error: 'Cannot change vehicle status. Vehicle has active trips.' 
        })
      }
    }

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        ...(registrationNumber && { registrationNumber }),
        ...(status && { status }),
        ...rest,
      },
    })

    res.json(vehicle)
  } catch (error) {
    console.error('Error updating vehicle:', error)
    res.status(500).json({ error: 'Error updating vehicle' })
  }
}

export const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params

    // Check if vehicle exists
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        trips: {
          where: { status: 'in_progress' },
        },
      },
    })

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    // Business rule: Cannot delete vehicle with active trips
    if (vehicle.trips.length > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete vehicle. Vehicle has active trips.' 
      })
    }

    await prisma.vehicle.delete({
      where: { id },
    })

    res.json({ message: 'Vehicle deleted successfully' })
  } catch (error) {
    console.error('Error deleting vehicle:', error)
    res.status(500).json({ error: 'Error deleting vehicle' })
  }
}
