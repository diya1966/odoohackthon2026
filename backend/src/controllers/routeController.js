import prisma from '../config/database.js'

export const getAllRoutes = async (req, res) => {
  try {
    const routes = await prisma.route.findMany({
      orderBy: { createdAt: 'desc' },
    })
    res.json(routes)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching routes' })
  }
}

export const getRouteById = async (req, res) => {
  try {
    const route = await prisma.route.findUnique({
      where: { id: req.params.id },
    })

    if (!route) {
      return res.status(404).json({ error: 'Route not found' })
    }

    res.json(route)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching route' })
  }
}

export const createRoute = async (req, res) => {
  try {
    const route = await prisma.route.create({
      data: req.body,
    })
    res.status(201).json(route)
  } catch (error) {
    res.status(500).json({ error: 'Error creating route' })
  }
}

export const updateRoute = async (req, res) => {
  try {
    const route = await prisma.route.update({
      where: { id: req.params.id },
      data: req.body,
    })

    res.json(route)
  } catch (error) {
    res.status(500).json({ error: 'Error updating route' })
  }
}

export const deleteRoute = async (req, res) => {
  try {
    await prisma.route.delete({
      where: { id: req.params.id },
    })

    res.json({ message: 'Route deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Error deleting route' })
  }
}
