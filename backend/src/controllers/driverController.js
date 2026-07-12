import prisma from '../config/database.js'

export const getAllDrivers = async (req, res) => {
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
        { name: { contains: search, mode: 'insensitive' } },
        { licenseNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.status = status
    }

    // Build orderBy clause for sorting
    const orderBy = {}
    orderBy[sortBy] = sortOrder

    const [drivers, total] = await Promise.all([
      prisma.driver.findMany({
        where,
        orderBy,
        skip,
        take,
      }),
      prisma.driver.count({ where }),
    ])

    res.json({
      drivers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('Error fetching drivers:', error)
    res.status(500).json({ error: 'Error fetching drivers' })
  }
}

export const getDriverById = async (req, res) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: req.params.id },
      include: {
        trips: {
          take: 5,
          orderBy: { startDate: 'desc' },
          include: {
            vehicle: {
              select: {
                registrationNumber: true,
                name: true,
              },
            },
            route: {
              select: {
                name: true,
                origin: true,
                destination: true,
              },
            },
          },
        },
      },
    })

    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' })
    }

    res.json(driver)
  } catch (error) {
    console.error('Error fetching driver:', error)
    res.status(500).json({ error: 'Error fetching driver' })
  }
}

export const createDriver = async (req, res) => {
  try {
    const { licenseNumber, email, status, ...rest } = req.body

    // Check if license number already exists
    const existingDriver = await prisma.driver.findUnique({
      where: { licenseNumber },
    })

    if (existingDriver) {
      return res.status(400).json({ error: 'License number already exists' })
    }

    // Check if email already exists
    const existingEmail = await prisma.driver.findUnique({
      where: { email },
    })

    if (existingEmail) {
      return res.status(400).json({ error: 'Email already exists' })
    }

    // Business rule: Check if license is expired
    const licenseExpiry = new Date(req.body.licenseExpiry)
    const today = new Date()
    if (licenseExpiry < today) {
      return res.status(400).json({ error: 'License has expired. Cannot add driver with expired license.' })
    }

    const driver = await prisma.driver.create({
      data: {
        licenseNumber,
        email,
        status: status || 'AVAILABLE',
        ...rest,
      },
    })

    res.status(201).json(driver)
  } catch (error) {
    console.error('Error creating driver:', error)
    res.status(500).json({ error: 'Error creating driver' })
  }
}

export const updateDriver = async (req, res) => {
  try {
    const { id } = req.params
    const { licenseNumber, email, status, licenseExpiry, ...rest } = req.body

    // Check if driver exists
    const existingDriver = await prisma.driver.findUnique({
      where: { id },
    })

    if (!existingDriver) {
      return res.status(404).json({ error: 'Driver not found' })
    }

    // Check if new license number conflicts with another driver
    if (licenseNumber && licenseNumber !== existingDriver.licenseNumber) {
      const conflictingDriver = await prisma.driver.findUnique({
        where: { licenseNumber },
      })

      if (conflictingDriver) {
        return res.status(400).json({ error: 'License number already exists' })
      }
    }

    // Check if new email conflicts with another driver
    if (email && email !== existingDriver.email) {
      const conflictingEmail = await prisma.driver.findUnique({
        where: { email },
      })

      if (conflictingEmail) {
        return res.status(400).json({ error: 'Email already exists' })
      }
    }

    // Business rule: Check if license is expired when updating
    if (licenseExpiry) {
      const expiryDate = new Date(licenseExpiry)
      const today = new Date()
      if (expiryDate < today) {
        return res.status(400).json({ error: 'License has expired.' })
      }
    }

    // Business rule: Check if driver has active trips when changing status to SUSPENDED
    if (status === 'SUSPENDED' && status !== existingDriver.status) {
      const activeTrips = await prisma.trip.count({
        where: {
          driverId: id,
          status: 'in_progress',
        },
      })

      if (activeTrips > 0) {
        return res.status(400).json({ 
          error: 'Cannot suspend driver. Driver has active trips.' 
        })
      }
    }

    const driver = await prisma.driver.update({
      where: { id },
      data: {
        ...(licenseNumber && { licenseNumber }),
        ...(email && { email }),
        ...(status && { status }),
        ...(licenseExpiry && { licenseExpiry: new Date(licenseExpiry) }),
        ...rest,
      },
    })

    res.json(driver)
  } catch (error) {
    console.error('Error updating driver:', error)
    res.status(500).json({ error: 'Error updating driver' })
  }
}

export const deleteDriver = async (req, res) => {
  try {
    const { id } = req.params

    // Check if driver exists
    const driver = await prisma.driver.findUnique({
      where: { id },
      include: {
        trips: {
          where: { status: 'in_progress' },
        },
      },
    })

    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' })
    }

    // Business rule: Cannot delete driver with active trips
    if (driver.trips.length > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete driver. Driver has active trips.' 
      })
    }

    await prisma.driver.delete({
      where: { id },
    })

    res.json({ message: 'Driver deleted successfully' })
  } catch (error) {
    console.error('Error deleting driver:', error)
    res.status(500).json({ error: 'Error deleting driver' })
  }
}
