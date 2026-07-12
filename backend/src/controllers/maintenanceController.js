import prisma from '../config/database.js'

export const getAllMaintenance = async (req, res) => {
  try {
    const { 
      search, 
      status, 
      priority,
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = 1,
      limit = 10 
    } = req.query

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const take = parseInt(limit)

    const where = {}
    
    if (search) {
      where.OR = [
        { issue: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (priority) {
      where.priority = priority
    }

    const orderBy = {}
    orderBy[sortBy] = sortOrder

    const [maintenance, total] = await Promise.all([
      prisma.maintenance.findMany({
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
              status: true,
            },
          },
        },
      }),
      prisma.maintenance.count({ where }),
    ])

    res.json({
      maintenance,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('Error fetching maintenance:', error)
    res.status(500).json({ error: 'Error fetching maintenance' })
  }
}

export const getMaintenanceById = async (req, res) => {
  try {
    const maintenance = await prisma.maintenance.findUnique({
      where: { id: req.params.id },
      include: {
        vehicle: true,
      },
    })

    if (!maintenance) {
      return res.status(404).json({ error: 'Maintenance record not found' })
    }

    res.json(maintenance)
  } catch (error) {
    console.error('Error fetching maintenance:', error)
    res.status(500).json({ error: 'Error fetching maintenance' })
  }
}

export const createMaintenance = async (req, res) => {
  try {
    const { vehicleId, ...rest } = req.body

    // Check if vehicle exists
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    })

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    // Business rule: Opening maintenance automatically changes vehicle status to IN_SHOP
    const maintenance = await prisma.$transaction(async (tx) => {
      const newMaintenance = await tx.maintenance.create({
        data: {
          vehicleId,
          status: 'OPEN',
          ...rest,
        },
      })

      await tx.vehicle.update({
        where: { id: vehicleId },
        data: { status: 'IN_SHOP' },
      })

      return newMaintenance
    })

    res.status(201).json(maintenance)
  } catch (error) {
    console.error('Error creating maintenance:', error)
    res.status(500).json({ error: 'Error creating maintenance' })
  }
}

export const updateMaintenance = async (req, res) => {
  try {
    const { id } = req.params
    const { status, ...rest } = req.body

    // Check if maintenance exists
    const existingMaintenance = await prisma.maintenance.findUnique({
      where: { id },
      include: {
        vehicle: true,
      },
    })

    if (!existingMaintenance) {
      return res.status(404).json({ error: 'Maintenance record not found' })
    }

    // Handle status changes with business rules
    if (status && status !== existingMaintenance.status) {
      if (status === 'COMPLETED') {
        // Business rule: Completing maintenance changes vehicle status back to AVAILABLE unless RETIRED
        await prisma.$transaction(async (tx) => {
          await tx.maintenance.update({
            where: { id },
            data: {
              status: 'COMPLETED',
              completedDate: new Date(),
              ...rest,
            },
          })

          if (existingMaintenance.vehicle.status !== 'RETIRED') {
            await tx.vehicle.update({
              where: { id: existingMaintenance.vehicleId },
              data: { status: 'AVAILABLE' },
            })
          }
        })
      }
    } else {
      // Update without status change
      const maintenance = await prisma.maintenance.update({
        where: { id },
        data: {
          ...(status && { status }),
          ...rest,
        },
      })
      return res.json(maintenance)
    }

    const maintenance = await prisma.maintenance.findUnique({
      where: { id },
      include: { vehicle: true },
    })

    res.json(maintenance)
  } catch (error) {
    console.error('Error updating maintenance:', error)
    res.status(500).json({ error: 'Error updating maintenance' })
  }
}

export const deleteMaintenance = async (req, res) => {
  try {
    const { id } = req.params

    // Check if maintenance exists
    const maintenance = await prisma.maintenance.findUnique({
      where: { id },
      include: {
        vehicle: true,
      },
    })

    if (!maintenance) {
      return res.status(404).json({ error: 'Maintenance record not found' })
    }

    // Business rule: If deleting an OPEN maintenance, restore vehicle to AVAILABLE
    if (maintenance.status === 'OPEN') {
      await prisma.$transaction(async (tx) => {
        await tx.maintenance.delete({
          where: { id },
        })

        if (maintenance.vehicle.status === 'IN_SHOP' && maintenance.vehicle.status !== 'RETIRED') {
          await tx.vehicle.update({
            where: { id: maintenance.vehicleId },
            data: { status: 'AVAILABLE' },
          })
        }
      })
    } else {
      await prisma.maintenance.delete({
        where: { id },
      })
    }

    res.json({ message: 'Maintenance record deleted successfully' })
  } catch (error) {
    console.error('Error deleting maintenance:', error)
    res.status(500).json({ error: 'Error deleting maintenance' })
  }
}
