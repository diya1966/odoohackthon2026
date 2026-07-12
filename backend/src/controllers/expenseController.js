import prisma from '../config/database.js'

export const getAllExpenses = async (req, res) => {
  try {
    const { 
      search, 
      vehicleId,
      expenseType,
      sortBy = 'expenseDate', 
      sortOrder = 'desc',
      page = 1,
      limit = 10 
    } = req.query

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const take = parseInt(limit)

    const where = {}
    
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { vehicle: { registrationNumber: { contains: search, mode: 'insensitive' } } },
        { vehicle: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (vehicleId) {
      where.vehicleId = vehicleId
    }

    if (expenseType) {
      where.expenseType = expenseType
    }

    const orderBy = {}
    orderBy[sortBy] = sortOrder

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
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
        },
      }),
      prisma.expense.count({ where }),
    ])

    res.json({
      expenses,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('Error fetching expenses:', error)
    res.status(500).json({ error: 'Error fetching expenses' })
  }
}

export const getExpenseById = async (req, res) => {
  try {
    const expense = await prisma.expense.findUnique({
      where: { id: req.params.id },
      include: {
        vehicle: true,
      },
    })

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    res.json(expense)
  } catch (error) {
    console.error('Error fetching expense:', error)
    res.status(500).json({ error: 'Error fetching expense' })
  }
}

export const createExpense = async (req, res) => {
  try {
    const { vehicleId, ...rest } = req.body

    // Check if vehicle exists
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    })

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' })
    }

    const expense = await prisma.expense.create({
      data: {
        vehicleId,
        ...rest,
      },
    })

    res.status(201).json(expense)
  } catch (error) {
    console.error('Error creating expense:', error)
    res.status(500).json({ error: 'Error creating expense' })
  }
}

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params

    // Check if expense exists
    const existingExpense = await prisma.expense.findUnique({
      where: { id },
    })

    if (!existingExpense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    const expense = await prisma.expense.update({
      where: { id },
      data: req.body,
    })

    res.json(expense)
  } catch (error) {
    console.error('Error updating expense:', error)
    res.status(500).json({ error: 'Error updating expense' })
  }
}

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params

    const expense = await prisma.expense.findUnique({
      where: { id },
    })

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    await prisma.expense.delete({
      where: { id },
    })

    res.json({ message: 'Expense deleted successfully' })
  } catch (error) {
    console.error('Error deleting expense:', error)
    res.status(500).json({ error: 'Error deleting expense' })
  }
}

export const getExpenseSummary = async (req, res) => {
  try {
    const { vehicleId, startDate, endDate } = req.query

    const where = {}
    if (vehicleId) where.vehicleId = vehicleId
    if (startDate && endDate) {
      where.expenseDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        vehicle: true,
      },
    })

    // Group by expense type
    const summaryByType = expenses.reduce((acc, expense) => {
      if (!acc[expense.expenseType]) {
        acc[expense.expenseType] = {
          count: 0,
          totalAmount: 0,
        }
      }
      acc[expense.expenseType].count += 1
      acc[expense.expenseType].totalAmount += expense.amount
      return acc
    }, {})

    // Group by vehicle
    const summaryByVehicle = expenses.reduce((acc, expense) => {
      const vehicleId = expense.vehicleId
      if (!acc[vehicleId]) {
        acc[vehicleId] = {
          vehicle: expense.vehicle,
          totalAmount: 0,
          count: 0,
        }
      }
      acc[vehicleId].totalAmount += expense.amount
      acc[vehicleId].count += 1
      return acc
    }, {})

    // Calculate operational cost per vehicle (Fuel + Maintenance + Other)
    const operationalCosts = {}
    for (const [vehicleId, data] of Object.entries(summaryByVehicle)) {
      // Get fuel costs for this vehicle
      const fuelLogs = await prisma.fuelLog.findMany({
        where: { vehicleId },
      })
      const fuelCost = fuelLogs.reduce((sum, log) => sum + log.fuelCost, 0)

      // Get maintenance costs for this vehicle
      const maintenanceRecords = await prisma.maintenance.findMany({
        where: { vehicleId },
      })
      const maintenanceCost = maintenanceRecords.reduce((sum, m) => sum + (m.cost || 0), 0)

      operationalCosts[vehicleId] = {
        vehicle: data.vehicle,
        fuelCost: Number(fuelCost.toFixed(2)),
        maintenanceCost: Number(maintenanceCost.toFixed(2)),
        otherExpenses: Number(data.totalAmount.toFixed(2)),
        totalOperationalCost: Number((fuelCost + maintenanceCost + data.totalAmount).toFixed(2)),
      }
    }

    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0)

    res.json({
      summaryByType,
      summaryByVehicle,
      operationalCosts,
      totalAmount: Number(totalAmount.toFixed(2)),
      totalExpenses: expenses.length,
    })
  } catch (error) {
    console.error('Error fetching expense summary:', error)
    res.status(500).json({ error: 'Error fetching expense summary' })
  }
}

export const getMonthlySummary = async (req, res) => {
  try {
    const { vehicleId, year, month } = req.query

    const where = {}
    if (vehicleId) where.vehicleId = vehicleId

    // Filter by year and month if provided
    if (year && month) {
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0, 23, 59, 59)
      where.expenseDate = {
        gte: startDate,
        lte: endDate,
      }
    }

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        vehicle: true,
      },
    })

    // Group by month
    const monthlyData = expenses.reduce((acc, expense) => {
      const date = new Date(expense.expenseDate)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthKey,
          totalAmount: 0,
          count: 0,
          byType: {},
        }
      }
      
      acc[monthKey].totalAmount += expense.amount
      acc[monthKey].count += 1
      
      if (!acc[monthKey].byType[expense.expenseType]) {
        acc[monthKey].byType[expense.expenseType] = 0
      }
      acc[monthKey].byType[expense.expenseType] += expense.amount
      
      return acc
    }, {})

    const result = Object.values(monthlyData).map(data => ({
      ...data,
      totalAmount: Number(data.totalAmount.toFixed(2)),
    }))

    res.json({
      monthlyData: result.sort((a, b) => b.month.localeCompare(a.month)),
    })
  } catch (error) {
    console.error('Error fetching monthly summary:', error)
    res.status(500).json({ error: 'Error fetching monthly summary' })
  }
}
