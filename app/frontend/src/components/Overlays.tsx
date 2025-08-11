import { useMemo } from 'react'
import { Plane } from '@react-three/drei'
import { Vector3, TextureLoader, CanvasTexture } from 'three'
import { useLoader } from '@react-three/fiber'
import { useAppStore } from '@/lib/state'
import { Star, filterVisibleStars, projectToSkyDome } from '@/lib/astro/visibility'

interface ConstellationOverlay {
  constellation: string
  imageUrl?: string
  anchorStars: string[] // Star IDs to position the overlay
}

interface OverlaysProps {
  stars: Star[]
  highlightedConstellation?: string
  radius?: number
}

// Sample overlays data
const overlayData: ConstellationOverlay[] = [
  {
    constellation: 'Ursa Major',
    imageUrl: '/src/assets/overlays/ursa-major.svg',
    anchorStars: ['dubhe', 'alkaid'], // Opposite corners
  },
  {
    constellation: 'Orion',
    imageUrl: '/src/assets/overlays/orion.svg',
    anchorStars: ['betelgeuse', 'rigel'], // Shoulder to foot
  }
]

function ConstellationOverlay({ 
  overlay, 
  stars, 
  location, 
  radius 
}: { 
  overlay: ConstellationOverlay
  stars: Star[]
  location: { latitude: number, longitude: number }
  radius: number
}) {
  const overlayGeometry = useMemo(() => {
    const visibleStars = filterVisibleStars(stars, location, new Date(), 5)
    const starMap = new Map(visibleStars.map(star => [star.id, star]))
    
    const anchorStars = overlay.anchorStars
      .map(id => starMap.get(id))
      .filter(star => star !== undefined)
    
    if (anchorStars.length < 2) return null
    
    const positions = anchorStars.map(star => projectToSkyDome(star!, radius))
    
    // Calculate center and scale
    const center = positions.reduce((acc, pos) => ({
      x: acc.x + pos.x / positions.length,
      y: acc.y + pos.y / positions.length,
      z: acc.z + pos.z / positions.length
    }), { x: 0, y: 0, z: 0 })
    
    // Calculate distance between first two anchor points for scale
    const distance = Math.sqrt(
      Math.pow(positions[1].x - positions[0].x, 2) +
      Math.pow(positions[1].y - positions[0].y, 2) +
      Math.pow(positions[1].z - positions[0].z, 2)
    )
    
    return {
      position: new Vector3(center.x, center.y, center.z),
      scale: distance / 2
    }
  }, [overlay, stars, location, radius])
  
  if (!overlayGeometry) return null
  
  // Create a simple geometric shape as constellation figure
  const color = overlay.constellation === 'Ursa Major' ? '#8b5cf6' : '#f59e0b'
  
  return (
    <group position={overlayGeometry.position}>
      <Plane args={[overlayGeometry.scale, overlayGeometry.scale * 0.6]}>
        <meshBasicMaterial 
          color={color}
          transparent 
          opacity={0.3}
          wireframe
        />
      </Plane>
    </group>
  )
}

export default function Overlays({ 
  stars, 
  highlightedConstellation,
  radius = 140 
}: OverlaysProps) {
  const { selectedLocation } = useAppStore()
  
  if (!selectedLocation) return null
  
  const location = {
    latitude: selectedLocation.lat,
    longitude: selectedLocation.lon
  }
  
  const overlaysToShow = highlightedConstellation 
    ? overlayData.filter(overlay => overlay.constellation === highlightedConstellation)
    : []
  
  return (
    <group>
      {overlaysToShow.map((overlay, index) => (
        <ConstellationOverlay
          key={`${overlay.constellation}_${index}`}
          overlay={overlay}
          stars={stars}
          location={location}
          radius={radius}
        />
      ))}
    </group>
  )
}