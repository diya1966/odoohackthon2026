import jwt from 'jsonwebtoken'
import { config } from '../config/index.js'
import prisma from '../config/database.js'

export const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' })
    }

    const decoded = jwt.verify(token, config.jwtSecret)
    
    // Fetch user from database to get current role and status
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    })

    if (!user) {
      return res.status(401).json({ error: 'User not found' })
    }

    req.user = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    }
    
    next()
  } catch (error) {
    res.status(401).json({ error: 'Token is not valid' })
  }
}
