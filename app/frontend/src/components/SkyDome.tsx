import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere } from '@react-three/drei'
import { BackSide, Vector3, Color } from 'three'

interface SkyDomeProps {
  sunIntensity: number
  radius?: number
}

export default function SkyDome({ sunIntensity, radius = 150 }: SkyDomeProps) {
  const skyRef = useRef<any>()
  
  const skyColors = useMemo(() => {
    const nightColor = new Color('#0f172a')  // Dark night
    const twilightColor = new Color('#1e293b') // Twilight
    const dayColor = new Color('#3b82f6')     // Day blue
    
    let skyColor: Color
    
    if (sunIntensity < 0.1) {
      skyColor = nightColor
    } else if (sunIntensity < 0.4) {
      skyColor = nightColor.lerp(twilightColor, sunIntensity / 0.4)
    } else {
      skyColor = twilightColor.lerp(dayColor, (sunIntensity - 0.4) / 0.6)
    }
    
    return skyColor
  }, [sunIntensity])
  
  return (
    <Sphere ref={skyRef} args={[radius, 32, 16]}>
      <meshBasicMaterial 
        color={skyColors}
        side={BackSide}
        transparent
        opacity={0.8}
      />
    </Sphere>
  )
}