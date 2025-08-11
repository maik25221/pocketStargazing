import { HorizontalCoordinates, CelestialCoordinates, Location, equatorialToHorizontal } from './coordinates'

export interface Star {
  id: string
  ra: number      // Right ascension in hours
  dec: number     // Declination in degrees
  magnitude: number
  name?: string
  constellation?: string
  distance?: number // Distance in light years
}

export interface VisibleStar extends Star {
  horizontal: HorizontalCoordinates
  screenX?: number
  screenY?: number
}

export function filterVisibleStars(
  stars: Star[], 
  location: Location, 
  date: Date = new Date(),
  minAltitude: number = 0
): VisibleStar[] {
  const visible: VisibleStar[] = []
  
  for (const star of stars) {
    const celestial: CelestialCoordinates = {
      ra: star.ra,
      dec: star.dec
    }
    
    const horizontal = equatorialToHorizontal(celestial, location, date)
    
    if (horizontal.altitude > minAltitude) {
      visible.push({
        ...star,
        horizontal
      })
    }
  }
  
  return visible
}

export function sortStarsByMagnitude(stars: VisibleStar[]): VisibleStar[] {
  return [...stars].sort((a, b) => a.magnitude - b.magnitude)
}

export function getLimitingMagnitude(
  sunAltitude: number,
  moonPhase: number = 0,
  lightPollution: number = 0
): number {
  let baseMagnitude = 6.5
  
  // Sun influence
  if (sunAltitude > -18) {
    const twilightFactor = Math.max(0, (sunAltitude + 18) / 18)
    baseMagnitude -= twilightFactor * 3
  }
  
  // Moon influence (simplified)
  baseMagnitude -= moonPhase * 1.5
  
  // Light pollution
  baseMagnitude -= lightPollution * 2
  
  return Math.max(1, baseMagnitude)
}

export function projectToSkyDome(
  star: VisibleStar,
  radius: number = 100
): { x: number, y: number, z: number } {
  const azRad = (star.horizontal.azimuth * Math.PI) / 180
  const altRad = (star.horizontal.altitude * Math.PI) / 180
  
  // Convert to Cartesian coordinates on dome
  const x = radius * Math.cos(altRad) * Math.sin(azRad)
  const y = radius * Math.sin(altRad)
  const z = radius * Math.cos(altRad) * Math.cos(azRad)
  
  return { x, y, z }
}