import { useRef, useMemo } from 'react'
import { Line } from '@react-three/drei'
import { Vector3 } from 'three'
import { useAppStore } from '@/lib/state'
import { Star, VisibleStar, filterVisibleStars, projectToSkyDome } from '@/lib/astro/visibility'

export interface ConstellationLine {
  constellation: string
  starA: string  // Star ID
  starB: string  // Star ID
}

export interface ConstellationData {
  name: string
  lines: ConstellationLine[]
  brightStars: string[] // Main stars that define the constellation
}

interface ConstellationsProps {
  stars: Star[]
  constellations: ConstellationData[]
  highlightedConstellation?: string
  radius?: number
}

// Sample constellation data
const sampleConstellations: ConstellationData[] = [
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

function createSampleStarsWithIds(): Star[] {
  const namedStars: Record<string, Partial<Star>> = {
    // Ursa Major (Big Dipper)
    dubhe: { ra: 11.0, dec: 61.8, magnitude: 1.8, name: 'Dubhe' },
    merak: { ra: 11.0, dec: 56.4, magnitude: 2.4, name: 'Merak' },
    phecda: { ra: 11.8, dec: 53.7, magnitude: 2.4, name: 'Phecda' },
    megrez: { ra: 12.3, dec: 57.0, magnitude: 3.3, name: 'Megrez' },
    alioth: { ra: 12.9, dec: 55.9, magnitude: 1.8, name: 'Alioth' },
    mizar: { ra: 13.4, dec: 54.9, magnitude: 2.3, name: 'Mizar' },
    alkaid: { ra: 13.8, dec: 49.3, magnitude: 1.9, name: 'Alkaid' },
    
    // Orion
    betelgeuse: { ra: 5.9, dec: 7.4, magnitude: 0.5, name: 'Betelgeuse' },
    rigel: { ra: 5.2, dec: -8.2, magnitude: 0.1, name: 'Rigel' },
    bellatrix: { ra: 5.4, dec: 6.3, magnitude: 1.6, name: 'Bellatrix' },
    mintaka: { ra: 5.5, dec: -0.3, magnitude: 2.2, name: 'Mintaka' },
    alnilam: { ra: 5.6, dec: -1.2, magnitude: 1.7, name: 'Alnilam' },
    alnitak: { ra: 5.7, dec: -1.9, magnitude: 1.8, name: 'Alnitak' },
    saiph: { ra: 5.8, dec: -9.7, magnitude: 2.1, name: 'Saiph' }
  }
  
  const stars: Star[] = []
  
  // Add named stars
  Object.entries(namedStars).forEach(([id, data]) => {
    stars.push({
      id,
      ra: data.ra!,
      dec: data.dec!,
      magnitude: data.magnitude!,
      name: data.name,
      constellation: id.includes('dubhe') || id.includes('merak') ? 'Ursa Major' : 'Orion',
      distance: Math.random() * 500 + 50
    })
  })
  
  // Add random background stars
  for (let i = 0; i < 500; i++) {
    stars.push({
      id: `random_${i}`,
      ra: Math.random() * 24,
      dec: (Math.random() - 0.5) * 180,
      magnitude: Math.random() * 5 + 1,
      name: `Star ${i}`,
      constellation: undefined,
      distance: Math.random() * 1000 + 10
    })
  }
  
  return stars
}

export default function Constellations({ 
  stars = createSampleStarsWithIds(), 
  constellations = sampleConstellations, 
  highlightedConstellation,
  radius = 140 
}: ConstellationsProps) {
  const { selectedLocation } = useAppStore()
  
  const constellationLines = useMemo(() => {
    if (!selectedLocation) return []
    
    const location = {
      latitude: selectedLocation.lat,
      longitude: selectedLocation.lon
    }
    
    const visibleStars = filterVisibleStars(stars, location, new Date(), 5)
    const starMap = new Map(visibleStars.map(star => [star.id, star]))
    
    const lines: Array<{
      constellation: string
      points: Vector3[]
      highlighted: boolean
    }> = []
    
    constellations.forEach(constellation => {
      constellation.lines.forEach(line => {
        const starA = starMap.get(line.starA)
        const starB = starMap.get(line.starB)
        
        if (starA && starB) {
          const pointA = projectToSkyDome(starA, radius)
          const pointB = projectToSkyDome(starB, radius)
          
          lines.push({
            constellation: constellation.name,
            points: [
              new Vector3(pointA.x, pointA.y, pointA.z),
              new Vector3(pointB.x, pointB.y, pointB.z)
            ],
            highlighted: highlightedConstellation === constellation.name
          })
        }
      })
    })
    
    return lines
  }, [stars, constellations, selectedLocation, highlightedConstellation, radius])
  
  return (
    <group>
      {constellationLines.map((line, index) => (
        <Line
          key={`${line.constellation}_${index}`}
          points={line.points}
          color={line.highlighted ? '#fbbf24' : '#64748b'}
          lineWidth={line.highlighted ? 3 : 1}
          transparent
          opacity={line.highlighted ? 0.9 : 0.4}
        />
      ))}
    </group>
  )
}

export { createSampleStarsWithIds, sampleConstellations }