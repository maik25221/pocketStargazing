import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import { BufferGeometry, Float32BufferAttribute } from 'three'

interface BackgroundStarsProps {
  count?: number
  radius?: number
}

export default function BackgroundStars({ count = 2000, radius = 100 }: BackgroundStarsProps) {
  const pointsRef = useRef<any>()
  console.log('BackgroundStars: rendering with count =', count, ', radius =', radius)
  
  const { positions, colors, sizes } = useMemo(() => {
    console.log('BackgroundStars: generating arrays for', count, 'stars')
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      // Distribución esférica uniforme
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = radius + Math.random() * 5
      
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
      
      // Colores variados de estrellas (blanco, azulado, amarillento)
      const starType = Math.random()
      if (starType < 0.7) {
        // Estrellas blancas
        colors[i * 3] = 1
        colors[i * 3 + 1] = 1
        colors[i * 3 + 2] = 1
      } else if (starType < 0.9) {
        // Estrellas azuladas
        colors[i * 3] = 0.8
        colors[i * 3 + 1] = 0.9
        colors[i * 3 + 2] = 1
      } else {
        // Estrellas amarillentas
        colors[i * 3] = 1
        colors[i * 3 + 1] = 0.95
        colors[i * 3 + 2] = 0.7
      }
      
      // Tamaños variados
      sizes[i] = Math.random() * 2 + 0.5
    }
    
    console.log('BackgroundStars: first 3 positions =', positions.slice(0, 9))
    console.log('BackgroundStars: first 3 colors =', colors.slice(0, 9))
    console.log('BackgroundStars: first 3 sizes =', sizes.slice(0, 3))
    return { positions, colors, sizes }
  }, [count, radius])

  const geometry = useMemo(() => {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('size', new Float32BufferAttribute(sizes, 1))
    return geo
  }, [positions, colors, sizes])

  // Rotación muy lenta para dar sensación de movimiento cósmico
  useFrame(() => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0002
      pointsRef.current.rotation.x += 0.0001
    }
  })

  return (
    <Points ref={pointsRef} geometry={geometry}>
      <PointMaterial
        vertexColors={false}
        color="#ffffff"
        size={10}
        sizeAttenuation={false}
        transparent={false}
        opacity={1.0}
      />
    </Points>
  )
}