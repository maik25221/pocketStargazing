import express from 'express'
import { cache } from '../services/cache.js'
import fs from 'fs/promises'
import path from 'path'

const router = express.Router()

export interface Star {
  id: string
  ra: number      // Right ascension in hours
  dec: number     // Declination in degrees
  magnitude: number
  name?: string
  constellation?: string
  distance?: number // Distance in light years
}

export interface ConstellationLine {
  constellation: string
  starA: string
  starB: string
}

export interface ConstellationData {
  name: string
  lines: ConstellationLine[]
  brightStars: string[]
}

async function loadStarCatalog(lod: 'low' | 'med' | 'high' = 'med'): Promise<Star[]> {
  const cacheKey = `star_catalog_${lod}`
  
  let stars = cache.get<Star[]>(cacheKey)
  if (stars) {
    return stars
  }

  try {
    // In a real implementation, you would load from actual star catalog files
    // For now, we'll generate sample data based on LOD
    const starCounts = { low: 1000, med: 5000, high: 10000 }
    const count = starCounts[lod]
    
    stars = generateSampleStars(count)
    
    cache.set(cacheKey, stars, 7 * 24 * 3600) // Cache for 7 days
    return stars
  } catch (error) {
    console.error('Error loading star catalog:', error)
    // Return minimal fallback data
    return generateSampleStars(100)
  }
}

function generateSampleStars(count: number): Star[] {
  const stars: Star[] = []
  
  // Named bright stars first
  const namedStars = [
    { id: 'sirius', ra: 6.75, dec: -16.72, magnitude: -1.46, name: 'Sirius', constellation: 'Canis Major', distance: 8.6 },
    { id: 'canopus', ra: 6.40, dec: -52.70, magnitude: -0.74, name: 'Canopus', constellation: 'Carina', distance: 310 },
    { id: 'arcturus', ra: 14.26, dec: 19.18, magnitude: -0.05, name: 'Arcturus', constellation: 'Boötes', distance: 37 },
    { id: 'vega', ra: 18.62, dec: 38.78, magnitude: 0.03, name: 'Vega', constellation: 'Lyra', distance: 25 },
    { id: 'capella', ra: 5.28, dec: 45.99, magnitude: 0.08, name: 'Capella', constellation: 'Auriga', distance: 43 },
    { id: 'rigel', ra: 5.24, dec: -8.20, magnitude: 0.13, name: 'Rigel', constellation: 'Orion', distance: 860 },
    { id: 'procyon', ra: 7.65, dec: 5.22, magnitude: 0.34, name: 'Procyon', constellation: 'Canis Minor', distance: 11 },
    { id: 'betelgeuse', ra: 5.92, dec: 7.41, magnitude: 0.50, name: 'Betelgeuse', constellation: 'Orion', distance: 550 },
    { id: 'altair', ra: 19.85, dec: 8.87, magnitude: 0.77, name: 'Altair', constellation: 'Aquila', distance: 17 },
    { id: 'aldebaran', ra: 4.60, dec: 16.51, magnitude: 0.85, name: 'Aldebaran', constellation: 'Taurus', distance: 65 }
  ]
  
  stars.push(...namedStars.slice(0, Math.min(namedStars.length, count)))
  
  // Fill remaining with random stars
  for (let i = namedStars.length; i < count; i++) {
    stars.push({
      id: `star_${i}`,
      ra: Math.random() * 24,
      dec: (Math.random() - 0.5) * 180,
      magnitude: Math.random() * 6,
      name: Math.random() > 0.9 ? `Star ${i}` : undefined,
      constellation: Math.random() > 0.7 ? 
        ['Ursa Major', 'Orion', 'Cassiopeia', 'Leo', 'Draco', 'Cygnus', 'Lyra'][Math.floor(Math.random() * 7)] : 
        undefined,
      distance: Math.random() * 1000 + 10
    })
  }
  
  return stars
}

async function loadConstellations(): Promise<ConstellationData[]> {
  const cacheKey = 'constellations'
  
  let constellations = cache.get<ConstellationData[]>(cacheKey)
  if (constellations) {
    return constellations
  }

  // Sample constellation data
  constellations = [
    {
      name: 'Ursa Major',
      lines: [
        { constellation: 'Ursa Major', starA: 'dubhe', starB: 'merak' },
        { constellation: 'Ursa Major', starA: 'merak', starB: 'phecda' },
        { constellation: 'Ursa Major', starA: 'phecda', starB: 'megrez' },
        { constellation: 'Ursa Major', starA: 'megrez', starB: 'alioth' },
        { constellation: 'Ursa Major', starA: 'alioth', starB: 'mizar' },
        { constellation: 'Ursa Major', starA: 'mizar', starB: 'alkaid' }
      ],
      brightStars: ['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid']
    },
    {
      name: 'Orion',
      lines: [
        { constellation: 'Orion', starA: 'betelgeuse', starB: 'bellatrix' },
        { constellation: 'Orion', starA: 'bellatrix', starB: 'mintaka' },
        { constellation: 'Orion', starA: 'mintaka', starB: 'alnilam' },
        { constellation: 'Orion', starA: 'alnilam', starB: 'alnitak' },
        { constellation: 'Orion', starA: 'alnitak', starB: 'saiph' },
        { constellation: 'Orion', starA: 'saiph', starB: 'rigel' },
        { constellation: 'Orion', starA: 'rigel', starB: 'mintaka' },
        { constellation: 'Orion', starA: 'betelgeuse', starB: 'alnilam' }
      ],
      brightStars: ['betelgeuse', 'rigel', 'bellatrix', 'mintaka', 'alnilam', 'alnitak', 'saiph']
    }
  ]
  
  cache.set(cacheKey, constellations, 30 * 24 * 3600) // Cache for 30 days
  return constellations
}

router.get('/stars', async (req, res) => {
  try {
    const lod = (req.query.lod as 'low' | 'med' | 'high') || 'med'
    const stars = await loadStarCatalog(lod)
    res.json(stars)
  } catch (error) {
    console.error('Error fetching star catalog:', error)
    res.status(500).json({ error: 'Failed to fetch star catalog' })
  }
})

router.get('/constellations', async (req, res) => {
  try {
    const constellations = await loadConstellations()
    res.json(constellations)
  } catch (error) {
    console.error('Error fetching constellations:', error)
    res.status(500).json({ error: 'Failed to fetch constellation data' })
  }
})

export default router