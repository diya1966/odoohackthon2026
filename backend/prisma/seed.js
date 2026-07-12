import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@transitops.com' },
    update: {},
    create: {
      email: 'admin@transitops.com',
      name: 'System Administrator',
      password: hashedPassword,
      role: 'ADMIN',
    },
  })

  console.log('✅ Created admin user:', admin.email)

  // Create demo users with different roles
  const demoUsers = [
    {
      email: 'fleet@transitops.com',
      name: 'Fleet Manager',
      password: await bcrypt.hash('fleet123', 10),
      role: 'FLEET_MANAGER',
    },
    {
      email: 'dispatcher@transitops.com',
      name: 'Dispatcher',
      password: await bcrypt.hash('dispatch123', 10),
      role: 'DISPATCHER',
    },
    {
      email: 'safety@transitops.com',
      name: 'Safety Officer',
      password: await bcrypt.hash('safety123', 10),
      role: 'SAFETY_OFFICER',
    },
    {
      email: 'finance@transitops.com',
      name: 'Financial Analyst',
      password: await bcrypt.hash('finance123', 10),
      role: 'FINANCIAL_ANALYST',
    },
  ]

  for (const userData of demoUsers) {
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    })
    console.log(`✅ Created ${userData.role}:`, userData.email)
  }

  // Create 20 Vehicles
  const vehicleTypes = ['Truck', 'Van', 'Bus', 'Semi-Truck', 'Pickup']
  const vehicleModels = ['Tata Prima', 'Mahindra Bolero Pickup', 'Ashok Leyland Dost', 'BharatBenz 2823C', 'Eicher Pro 2049']
  
  for (let i = 1; i <= 20; i++) {
    const vehicle = await prisma.vehicle.upsert({
      where: { registrationNumber: `VH-${String(i).padStart(3, '0')}` },
      update: {},
      create: {
        registrationNumber: `VH-${String(i).padStart(3, '0')}`,
        name: `${vehicleModels[i % vehicleModels.length]} ${i}`,
        model: vehicleModels[i % vehicleModels.length],
        type: vehicleTypes[i % vehicleTypes.length],
        maxLoadCapacity: 5000 + (i * 1000),
        currentOdometer: 50000 + (i * 1000),
        acquisitionCost: 800000 + (i * 150000),
        purchaseDate: new Date(2023, 0, 1 + i),
        status: 'AVAILABLE',
      },
    })
    console.log(`✅ Created vehicle:`, vehicle.registrationNumber)
  }

  // Create 20 Drivers
  const driverNames = [
    'Rajesh Kumar', 'Amit Sharma', 'Sunil Verma', 'Ramesh Singh', 'Sanjay Gupta',
    'Anil Yadav', 'Vijay Patil', 'Deepak Mishra', 'Manoj Joshi', 'Vikram Rathore',
    'Suresh Reddy', 'Harpreet Singh', 'Arjun Nair', 'Rahul Bose', 'Krishna Murthy',
    'Ganesh Iyer', 'Mahendra Prasad', 'Sandip Ghosal', 'Dinesh Choudhary', 'Praveen Rao'
  ]

  for (let i = 0; i < 20; i++) {
    const driver = await prisma.driver.upsert({
      where: { licenseNumber: `LIC-${String(i + 1).padStart(5, '0')}` },
      update: {},
      create: {
        name: driverNames[i],
        licenseNumber: `LIC-${String(i + 1).padStart(5, '0')}`,
        licenseCategory: ['A', 'B', 'C', 'D'][i % 4],
        licenseExpiry: new Date(2025, 11, 31),
        phone: `+91 ${String(98765 - i).padStart(5, '0')} ${String(43210 + i * 100).padStart(5, '0')}`,
        email: `driver${i + 1}@transitops.com`,
        safetyScore: 85 + (i % 15),
        status: 'AVAILABLE',
      },
    })
    console.log(`✅ Created driver:`, driver.name)
  }

  // Get vehicles and drivers for relationships
  const vehicles = await prisma.vehicle.findMany()
  const drivers = await prisma.driver.findMany()

  // Create 50 Trips
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Kolkata', 'Chennai', 'Hyderabad', 'Pune', 'Ahmedabad']
  
  for (let i = 1; i <= 50; i++) {
    const trip = await prisma.trip.upsert({
      where: { tripNumber: `TRIP-${String(i).padStart(3, '0')}` },
      update: {},
      create: {
        tripNumber: `TRIP-${String(i).padStart(3, '0')}`,
        source: cities[i % cities.length],
        destination: cities[(i + 1) % cities.length],
        vehicleId: vehicles[i % vehicles.length].id,
        driverId: drivers[i % drivers.length].id,
        cargoWeight: 1000 + (i * 500),
        plannedDistance: 100 + (i * 50),
        revenue: 15000 + (i * 3000),
        startDate: new Date(2024, 0, 1 + i),
        endDate: new Date(2024, 0, 2 + i),
        fuelUsed: 20 + (i * 5),
        finalOdometer: 50000 + (i * 1000),
        status: ['DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'][i % 4],
      },
    })
    console.log(`✅ Created trip:`, trip.tripNumber)
  }

  // Create 20 Fuel Logs
  for (let i = 1; i <= 20; i++) {
    let tripId = null
    if (i <= 50) {
      const trip = await prisma.trip.findFirst({ 
        where: { tripNumber: `TRIP-${String(i).padStart(3, '0')}` } 
      })
      tripId = trip?.id
    }
    
    const fuelLogId = `65f0000000000000000000${String(i).padStart(2, '0')}`
    const fuelLog = await prisma.fuelLog.upsert({
      where: { id: fuelLogId },
      update: {},
      create: {
        id: fuelLogId,
        vehicleId: vehicles[i % vehicles.length].id,
        tripId: tripId,
        fuelLiters: 30 + (i * 10),
        fuelCost: (30 + (i * 10)) * 102.5,
        fuelPricePerLiter: 102.5,
        date: new Date(2024, 0, i),
        odometer: 50000 + (i * 1000),
      },
    })
    console.log(`✅ Created fuel log for:`, vehicles[i % vehicles.length].registrationNumber)
  }

  // Create 20 Expenses
  const expenseTypes = ['MAINTENANCE', 'REPAIR', 'TOLL', 'PARKING', 'INSURANCE', 'OTHER']
  
  for (let i = 1; i <= 20; i++) {
    const expenseId = `65e0000000000000000000${String(i).padStart(2, '0')}`
    const expense = await prisma.expense.upsert({
      where: { id: expenseId },
      update: {},
      create: {
        id: expenseId,
        vehicleId: vehicles[i % vehicles.length].id,
        expenseType: expenseTypes[i % expenseTypes.length],
        amount: 2000 + (i * 1000),
        description: `${expenseTypes[i % expenseTypes.length]} expense for vehicle`,
        expenseDate: new Date(2024, 0, i),
      },
    })
    console.log(`✅ Created expense:`, expense.expenseType)
  }

  // Create 10 Maintenance Records
  const maintenanceIssues = [
    'Engine overheating', 'Brake pad replacement', 'Oil change', 'Tire rotation',
    'Transmission service', 'AC repair', 'Battery replacement', 'Suspension check',
    'Exhaust system repair', 'Coolant flush'
  ]
  const priorities = ['low', 'medium', 'high', 'urgent']

  for (let i = 1; i <= 10; i++) {
    const maintenanceId = `65d0000000000000000000${String(i).padStart(2, '0')}`
    const maintenance = await prisma.maintenance.upsert({
      where: { id: maintenanceId },
      update: {},
      create: {
        id: maintenanceId,
        vehicleId: vehicles[i % vehicles.length].id,
        issue: maintenanceIssues[i % maintenanceIssues.length],
        description: `Detailed description for ${maintenanceIssues[i % maintenanceIssues.length]}`,
        priority: priorities[i % priorities.length],
        cost: 5000 + (i * 5000),
        scheduledDate: new Date(2024, 0, i),
        completedDate: i % 2 === 0 ? new Date(2024, 0, i + 1) : null,
        status: i % 2 === 0 ? 'COMPLETED' : 'OPEN',
      },
    })
    console.log(`✅ Created maintenance:`, maintenance.issue)
  }

  console.log('🎉 Seed completed successfully!')
  console.log('📊 Summary:')
  console.log('  - 5 Users')
  console.log('  - 20 Vehicles')
  console.log('  - 20 Drivers')
  console.log('  - 50 Trips')
  console.log('  - 20 Fuel Logs')
  console.log('  - 20 Expenses')
  console.log('  - 10 Maintenance Records')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
