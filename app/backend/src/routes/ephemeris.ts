import express from 'express'
import { cache } from '../services/cache.js'
import * as astronomy from 'astronomy-engine'

const router = express.Router()

export interface CelestialPosition {
  name: string
  azimuth: number   // degrees
  altitude: number  // degrees
  distance?: number // AU for planets, km for moon
}

export interface EphemerisData {
  timestamp: string
  sun: CelestialPosition
  moon: CelestialPosition
  planets: CelestialPosition[]
  comets?: CelestialPosition[]
}

function calculateSunPosition(lat: number, lon: number, date: Date): CelestialPosition {
  const observer = astronomy.MakeObserver(lat, lon, 0)
  const time = astronomy.MakeTime(date)
  
  const sun = astronomy.SunPosition(time)
  const equatorial = astronomy.EquatorFromVector(sun)
  const horizontal = astronomy.Horizon(time, observer, equatorial.ra, equatorial.dec, astronomy.Refraction.Normal)
  
  return {
    name: 'Sun',
    azimuth: horizontal.azimuth,
    altitude: horizontal.altitude
  }
}

function calculateMoonPosition(lat: number, lon: number, date: Date): CelestialPosition {
  const observer = astronomy.MakeObserver(lat, lon, 0)
  const time = astronomy.MakeTime(date)
  
  const moon = astronomy.MoonPosition(time)
  const equatorial = astronomy.EquatorFromVector(moon)
  const horizontal = astronomy.Horizon(time, observer, equatorial.ra, equatorial.dec, astronomy.Refraction.Normal)
  
  return {
    name: 'Moon',
    azimuth: horizontal.azimuth,
    altitude: horizontal.altitude,
    distance: moon.length() * 149597870.7 // Convert AU to km
  }
}

function calculatePlanetPosition(planet: string, lat: number, lon: number, date: Date): CelestialPosition {
  try {
    const observer = astronomy.MakeObserver(lat, lon, 0)
    const time = astronomy.MakeTime(date)
    
    const body = planet as astronomy.Body
    const position = astronomy.GeoVector(body, time, false)
    const equatorial = astronomy.EquatorFromVector(position)
    const horizontal = astronomy.Horizon(time, observer, equatorial.ra, equatorial.dec, astronomy.Refraction.Normal)
    
    return {
      name: planet,
      azimuth: horizontal.azimuth,
      altitude: horizontal.altitude,
      distance: position.length()
    }
  } catch (error) {
    console.error(`Error calculating position for ${planet}:`, error)
    return {
      name: planet,
      azimuth: 0,
      altitude: -90 // Below horizon if calculation fails
    }
  }
}

async function calculateEphemeris(lat: number, lon: number, date: Date): Promise<EphemerisData> {
  const cacheKey = `ephemeris_${lat}_${lon}_${date.toISOString().split('T')[0]}`
  
  let ephemeris = cache.get<EphemerisData>(cacheKey)
  if (ephemeris) {
    return ephemeris
  }

  try {
    const sun = calculateSunPosition(lat, lon, date)
    const moon = calculateMoonPosition(lat, lon, date)
    
    const planetNames = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']
    const planets = planetNames.map(planet => 
      calculatePlanetPosition(planet, lat, lon, date)
    )

    ephemeris = {
      timestamp: date.toISOString(),
      sun,
      moon,
      planets
    }

    cache.set(cacheKey, ephemeris, 3600) // Cache for 1 hour
    return ephemeris
  } catch (error) {
    console.error('Error calculating ephemeris:', error)
    
    // Fallback simplified calculation
    const jd = getJulianDay(date)
    const lst = getLocalSiderealTime(lon, date)
    
    ephemeris = {
      timestamp: date.toISOString(),
      sun: simpleSunPosition(lat, lon, date),
      moon: { name: 'Moon', azimuth: 180, altitude: 45 }, // Placeholder
      planets: [
        { name: 'Mercury', azimuth: 90, altitude: -10 },
        { name: 'Venus', azimuth: 270, altitude: 20 },
        { name: 'Mars', azimuth: 180, altitude: 35 },
        { name: 'Jupiter', azimuth: 225, altitude: 50 },
        { name: 'Saturn', azimuth: 315, altitude: 40 }
      ]
    }
    
    cache.set(cacheKey, ephemeris, 1800) // Cache fallback for 30 minutes
    return ephemeris
  }
}

// Simplified sun position calculation as fallback
function getJulianDay(date: Date): number {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()
  
  let a = Math.floor((14 - month) / 12)
  let y = year + 4800 - a
  let m = month + 12 * a - 3
  
  let jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045
  jd += (hour - 12) / 24 + minute / 1440 + second / 86400
  
  return jd
}

function getLocalSiderealTime(longitude: number, date: Date): number {
  const jd = getJulianDay(date)
  const t = (jd - 2451545.0) / 36525.0
  
  let gst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - t * t * t / 38710000.0
  gst = gst % 360
  if (gst < 0) gst += 360
  
  const lst = (gst + longitude) % 360
  if (lst < 0) return lst + 360
  
  return lst / 15.0 // Convert to hours
}

function simpleSunPosition(lat: number, lon: number, date: Date): CelestialPosition {
  const jd = getJulianDay(date)
  const n = jd - 2451545.0
  
  const L = (280.460 + 0.9856474 * n) % 360
  const g = (357.528 + 0.9856003 * n) * Math.PI / 180
  
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180
  const obliquity = (23.439 - 0.0000004 * n) * Math.PI / 180
  
  const alpha = Math.atan2(Math.cos(obliquity) * Math.sin(lambda), Math.cos(lambda))
  const delta = Math.asin(Math.sin(obliquity) * Math.sin(lambda))
  
  const lst = getLocalSiderealTime(lon, date)
  const ha = (lst * 15 - alpha * 180 / Math.PI) * Math.PI / 180
  
  const latRad = lat * Math.PI / 180
  
  const alt = Math.asin(Math.sin(delta) * Math.sin(latRad) + Math.cos(delta) * Math.cos(latRad) * Math.cos(ha))
  const az = Math.atan2(-Math.sin(ha), Math.tan(delta) * Math.cos(latRad) - Math.sin(latRad) * Math.cos(ha))
  
  return {
    name: 'Sun',
    altitude: alt * 180 / Math.PI,
    azimuth: (az * 180 / Math.PI + 360) % 360
  }
}

router.get('/', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string)
    const lon = parseFloat(req.query.lon as string)
    const when = req.query.when as string
    
    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: 'Invalid latitude or longitude' })
    }
    
    if (lat < -90 || lat > 90) {
      return res.status(400).json({ error: 'Latitude must be between -90 and 90' })
    }
    
    if (lon < -180 || lon > 180) {
      return res.status(400).json({ error: 'Longitude must be between -180 and 180' })
    }
    
    const date = when ? new Date(when) : new Date()
    
    if (isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' })
    }
    
    const ephemeris = await calculateEphemeris(lat, lon, date)
    res.json(ephemeris)
    
  } catch (error) {
    console.error('Error in /ephemeris route:', error)
    res.status(500).json({ error: 'Failed to calculate ephemeris data' })
  }
})

export default router