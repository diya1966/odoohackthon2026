import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { execSync } from 'child_process'
import dotenv from 'dotenv'

// Load environment variables from .env
dotenv.config()

const useInMemory = process.env.USE_IN_MEMORY_DB !== 'false'

if (useInMemory) {
  console.log('🚀 Starting in-memory MongoDB replica set on port 27017 (forcing win32-x64 binary)...')
  try {
    const replset = await MongoMemoryReplSet.create({
      binary: {
        arch: 'x64',
        platform: 'win32',
        version: '7.0.5',
      },
      replSet: {
        name: 'rs0',
        count: 1,
        storageEngine: 'wiredTiger',
      },
      instanceOpts: [
        {
          port: 27017,
          dbName: 'transitops',
        }
      ]
    })

    const baseUri = replset.getUri()
    // Ensure the database name is in the connection string (Prisma requires it)
    const uri = baseUri.includes('/?') 
      ? baseUri.replace('/?', '/transitops?')
      : `${baseUri.replace(/\/$/, '')}/transitops`

    console.log(`✅ MongoDB Replica Set running at: ${uri}`)

    // Ensure DATABASE_URL is set correctly in environment
    process.env.DATABASE_URL = uri

    console.log('📦 Pushing database schema to MongoDB...')
    execSync('npx prisma db push --accept-data-loss', { stdio: 'inherit' })

    console.log('🌱 Seeding database...')
    execSync('node prisma/seed.js', { stdio: 'inherit' })
  } catch (error) {
    console.error('❌ Failed to start in-memory development database:', error)
    process.exit(1)
  }
} else {
  const databaseUrl = process.env.DATABASE_URL
  console.log(`🔌 Connecting to external MongoDB database at: ${databaseUrl}`)
  try {
    console.log('📦 Pushing database schema to MongoDB...')
    // Use prisma db push without --accept-data-loss to avoid accidental data loss on real DB
    execSync('npx prisma db push', { stdio: 'inherit' })

    // Conditionally seed database if configured
    if (process.env.SEED_DATABASE === 'true') {
      console.log('🌱 Seeding database...')
      execSync('node prisma/seed.js', { stdio: 'inherit' })
    }
  } catch (error) {
    console.error('❌ Failed to push schema or seed external database:', error)
    process.exit(1)
  }
}

console.log('🚀 Starting Express server...')
try {
  await import('./server.js')
} catch (error) {
  console.error('❌ Failed to start Express server:', error)
  process.exit(1)
}

