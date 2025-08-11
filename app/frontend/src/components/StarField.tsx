import { useRef, useMemo, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import { Vector3, BufferGeometry, Float32BufferAttribute, Raycaster, Vector2 } from 'three'
import { useAppStore } from '@/lib/state'
import { Star, VisibleStar, filterVisibleStars, projectToSkyDome } from '@/lib/astro/visibility'

interface StarFieldProps {
  stars: Star[]
  sunIntensity: number
  onStarHover?: (star: VisibleStar | null) => void
  radius?: number
}

function generateSampleStars(count: number = 1000): Star[] {
  const stars: Star[] = []
  
  for (let i = 0; i < count; i++) {
    stars.push({
      id: `star_${i}`,
      ra: Math.random() * 24, // 0-24 hours
      dec: (Math.random() - 0.5) * 180, // -90 to +90 degrees
      magnitude: Math.random() * 6, // 0-6 magnitude
      name: `Star ${i}`,
      constellation: ['Ursa Major', 'Orion', 'Cassiopeia', 'Leo', 'Draco'][Math.floor(Math.random() * 5)],
      distance: Math.random() * 1000 + 10
    })
  }
  
  return stars
}

export default function StarField({ 
  stars = generateSampleStars(), 
  sunIntensity, 
  onStarHover,
  radius = 140 
}: StarFieldProps) {
  const pointsRef = useRef<any>()
  const { selectedLocation, settings } = useAppStore()
  const { camera, raycaster, gl } = useThree()
  const [hoveredStar, setHoveredStar] = useState<VisibleStar | null>(null)
  
  const { positions, colors, sizes, visibleStars } = useMemo(() => {
    if (!selectedLocation) {
      return { positions: new Float32Array(0), colors: new Float32Array(0), sizes: new Float32Array(0), visibleStars: [] }
    }
    
    const location = {
      latitude: selectedLocation.lat,
      longitude: selectedLocation.lon
    }
    
    const visible = filterVisibleStars(stars, location, new Date(), 5) // Only stars above 5° altitude
    
    const positionsArray = new Float32Array(visible.length * 3)
    const colorsArray = new Float32Array(visible.length * 3)
    const sizesArray = new Float32Array(visible.length)
    
    visible.forEach((star, i) => {
      const projected = projectToSkyDome(star, radius)
      
      positionsArray[i * 3] = projected.x
      positionsArray[i * 3 + 1] = projected.y
      positionsArray[i * 3 + 2] = projected.z
      
      // Star brightness based on magnitude (lower magnitude = brighter)
      const brightness = Math.max(0, 1 - (star.magnitude / 6))
      const finalBrightness = brightness * Math.max(0.1, 1 - sunIntensity * 0.9)
      
      colorsArray[i * 3] = finalBrightness      // R
      colorsArray[i * 3 + 1] = finalBrightness * 0.9  // G (slightly blue-white)
      colorsArray[i * 3 + 2] = finalBrightness // B
      
      // Size based on magnitude
      sizesArray[i] = Math.max(1, (7 - star.magnitude) * 0.5) * finalBrightness
    })
    
    return {
      positions: positionsArray,
      colors: colorsArray,
      sizes: sizesArray,
      visibleStars: visible
    }
  }, [stars, selectedLocation, sunIntensity, radius])
  
  const geometry = useMemo(() => {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('size', new Float32BufferAttribute(sizes, 1))
    return geo
  }, [positions, colors, sizes])
  
  const handlePointerMove = (event: any) => {
    if (!pointsRef.current || visibleStars.length === 0) return
    
    const mouse = new Vector2()
    const rect = gl.domElement.getBoundingClientRect()
    
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    
    raycaster.setFromCamera(mouse, camera)
    
    // Find closest star to mouse
    let closestStar: VisibleStar | null = null
    let minDistance = Infinity
    
    visibleStars.forEach((star) => {
      const projected = projectToSkyDome(star, radius)
      const starVector = new Vector3(projected.x, projected.y, projected.z)
      
      const distance = raycaster.ray.distanceToPoint(starVector)
      if (distance < 2 && distance < minDistance) { // Within 2 units
        minDistance = distance
        closestStar = star
      }
    })
    
    if (closestStar !== hoveredStar) {
      setHoveredStar(closestStar)
      onStarHover?.(closestStar)
    }
  }
  
  if (positions.length === 0) {
    return null
  }
  
  return (
    <Points
      ref={pointsRef}
      geometry={geometry}
      onPointerMove={handlePointerMove}
    >
      <PointMaterial
        vertexColors
        size={2}
        sizeAttenuation={false}
        transparent
        alphaTest={0.001}
        opacity={1}
      />
    </Points>
  )
}