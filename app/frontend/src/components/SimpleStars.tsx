import { useMemo } from 'react'

interface SimpleStarsProps {
  count?: number
  radius?: number
}

export default function SimpleStars({ count = 500, radius = 50 }: SimpleStarsProps) {
  // Creating mesh-based stars for better compatibility
  
  const stars = useMemo(() => {
    const starsArray = []
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = radius + Math.random() * 10
      
      const x = r * Math.sin(phi) * Math.cos(theta)
      const y = r * Math.sin(phi) * Math.sin(theta)
      const z = r * Math.cos(phi)
      
      const size = Math.random() * 0.06 + 0.03
      const color = Math.random() > 0.8 ? '#ffddaa' : '#ffffff'
      
      starsArray.push({ x, y, z, size, color })
    }
    return starsArray
  }, [count, radius])

  return (
    <>
      {stars.map((star, index) => (
        <mesh key={index} position={[star.x, star.y, star.z]}>
          <sphereGeometry args={[star.size, 8, 8]} />
          <meshBasicMaterial color={star.color} />
        </mesh>
      ))}
    </>
  )
}