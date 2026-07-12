import prisma from '../config/database.js'

export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [
      totalVehicles,
      activeVehicles,
      vehiclesInMaintenance,
      totalDrivers,
      activeDrivers,
      totalTrips,
      activeTrips,
      pendingTrips,
      completedTrips,
      totalRoutes,
      activeRoutes,
      todayMaintenance,
      totalMaintenance,
    ] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { status: 'active' } }),
      prisma.vehicle.count({ where: { status: 'maintenance' } }),
      prisma.driver.count(),
      prisma.driver.count({ where: { status: 'active' } }),
      prisma.trip.count(),
      prisma.trip.count({ where: { status: 'in_progress' } }),
      prisma.trip.count({ where: { status: 'scheduled' } }),
      prisma.trip.count({ where: { status: 'completed' } }),
      prisma.route.count(),
      prisma.route.count({ where: { status: 'active' } }),
      prisma.maintenance.count({
        where: {
          scheduledDate: {
            gte: today,
          },
        },
      }),
      prisma.maintenance.count(),
    ])

    // Calculate fleet utilization
    const fleetUtilization = totalVehicles > 0 
      ? Math.round((activeVehicles / totalVehicles) * 100) 
      : 0

    // Mock financial data (in production, this would come from actual financial records)
    const todayFuelCost = 1250.50
    const todayExpenses = 2340.75
    const maintenanceCost = 15420.00
    const totalOperationalCost = 45678.50

    res.json({
      kpis: {
        activeVehicles,
        availableVehicles: activeVehicles - activeTrips, // Approximate
        vehiclesInMaintenance,
        activeTrips,
        pendingTrips,
        driversOnDuty: activeDrivers,
        fleetUtilization,
        todayFuelCost,
        todayExpenses,
        maintenanceCost,
        totalOperationalCost,
      },
      vehicles: {
        total: totalVehicles,
        active: activeVehicles,
        maintenance: vehiclesInMaintenance,
      },
      drivers: {
        total: totalDrivers,
        active: activeDrivers,
      },
      routes: {
        total: totalRoutes,
        active: activeRoutes,
      },
      trips: {
        total: totalTrips,
        active: activeTrips,
        pending: pendingTrips,
        completed: completedTrips,
      },
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    res.status(500).json({ error: 'Error fetching dashboard stats' })
  }
}

export const getRecentTrips = async (req, res) => {
  try {
    // Mock trips data for now - in production, this would query the database
    const trips = [
      { id: 1, vehicleId: 'VH-001', driverName: 'Rajesh Kumar', route: 'Mumbai - Pune', origin: 'Mumbai', destination: 'Pune', status: 'in_progress', startDate: new Date(), distance: 150 },
      { id: 2, vehicleId: 'VH-002', driverName: 'Amit Sharma', route: 'Delhi - Jaipur', origin: 'Delhi', destination: 'Jaipur', status: 'completed', startDate: new Date(Date.now() - 86400000), distance: 270 },
      { id: 3, vehicleId: 'VH-003', driverName: 'Sunil Verma', route: 'Bangalore - Chennai', origin: 'Bangalore', destination: 'Chennai', status: 'scheduled', startDate: new Date(Date.now() + 3600000), distance: 350 },
      { id: 4, vehicleId: 'VH-004', driverName: 'Ramesh Singh', route: 'Mumbai - Pune', origin: 'Mumbai', destination: 'Pune', status: 'completed', startDate: new Date(Date.now() - 172800000), distance: 150 },
      { id: 5, vehicleId: 'VH-005', driverName: 'Sanjay Gupta', route: 'Hyderabad - Vijayawada', origin: 'Hyderabad', destination: 'Vijayawada', status: 'in_progress', startDate: new Date(Date.now() - 7200000), distance: 275 },
    ]

    res.json(trips)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching recent trips' })
  }
}

export const getRecentExpenses = async (req, res) => {
  try {
    // Mock expenses data - in production, this would come from an expenses table
    const expenses = [
      { id: 1, type: 'Fuel', amount: 450.00, date: new Date(), description: 'Diesel refill' },
      { id: 2, type: 'Maintenance', amount: 1200.00, date: new Date(Date.now() - 86400000), description: 'Brake replacement' },
      { id: 3, type: 'Insurance', amount: 2500.00, date: new Date(Date.now() - 172800000), description: 'Monthly premium' },
      { id: 4, type: 'Fuel', amount: 380.00, date: new Date(Date.now() - 259200000), description: 'Gas refill' },
      { id: 5, type: 'Tolls', amount: 75.00, date: new Date(Date.now() - 345600000), description: 'Highway tolls' },
    ]

    res.json(expenses)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching recent expenses' })
  }
}

export const getUpcomingLicenseExpiry = async (req, res) => {
  try {
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

    const drivers = await prisma.driver.findMany({
      where: {
        licenseExpiry: {
          lte: thirtyDaysFromNow,
          gte: new Date(),
        },
      },
      orderBy: { licenseExpiry: 'asc' },
      take: 10,
      select: {
        id: true,
        name: true,
        licenseNumber: true,
        licenseExpiry: true,
        phone: true,
      },
    })

    res.json(drivers)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching upcoming license expiries' })
  }
}

export const getVehiclesInShop = async (req, res) => {
  try {
    // Mock vehicles in shop data
    const vehicles = [
      { id: 1, vehicleId: 'VH-006', licensePlate: 'MH-12-PQ-7890', type: 'Truck', make: 'Tata', model: 'Prima', maintenanceType: 'Engine Repair', scheduledDate: new Date(), estimatedCost: 25000 },
      { id: 2, vehicleId: 'VH-007', licensePlate: 'DL-3C-AB-4567', type: 'Van', make: 'Mahindra', model: 'Bolero Pickup', maintenanceType: 'Brake Replacement', scheduledDate: new Date(Date.now() - 86400000), estimatedCost: 8000 },
      { id: 3, vehicleId: 'VH-008', licensePlate: 'KA-03-DE-1234', type: 'Truck', make: 'Eicher', model: 'Pro 2049', maintenanceType: 'Oil Change', scheduledDate: new Date(Date.now() - 172800000), estimatedCost: 1500 },
    ]

    res.json(vehicles)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching vehicles in shop' })
  }
}
