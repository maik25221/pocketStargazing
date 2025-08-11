import { useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { Sphere, useTexture } from '@react-three/drei'
import { Mesh, Vector3, Raycaster, Vector2 } from 'three'

interface EarthWithDreiTextureProps {
  onLocationSelect: (lat: number, lon: number) => void
}

export function EarthWithDreiTexture({ onLocationSelect }: EarthWithDreiTextureProps) {
  const meshRef = useRef<Mesh>(null)
  const { camera, gl, raycaster } = useThree()
  const [selectedPoint, setSelectedPoint] = useState<Vector3 | null>(null)
  
  console.log('EarthWithDreiTexture: Attempting to load texture with useTexture hook')
  
  // Usar useTexture de @react-three/drei (debe estar fuera de try/catch)
  const earthTexture = useTexture('/textures/earth-texture.jpg')
  console.log('useTexture loaded successfully:', earthTexture)
  
  // Configurar la textura para mapeo correcto
  if (earthTexture) {
    earthTexture.flipY = false
    earthTexture.wrapS = 1000  // RepeatWrapping
    earthTexture.wrapT = 1001  // ClampToEdgeWrapping 
  }
  
  const handleClick = (event: any) => {
    if (!meshRef.current) return
    
    const mouse = new Vector2()
    const rect = gl.domElement.getBoundingClientRect()
    
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    
    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObject(meshRef.current)
    
    if (intersects.length > 0) {
      const point = intersects[0].point.clone()
      setSelectedPoint(point)
      
      const lat = Math.asin(point.y / point.length()) * (180 / Math.PI)
      const lon = Math.atan2(point.z, point.x) * (180 / Math.PI)
      
      onLocationSelect(lat, lon)
    }
  }

  return (
    <group>
      <Sphere
        ref={meshRef}
        args={[1, 64, 32]}
        onClick={handleClick}
      >
        <meshBasicMaterial
          map={earthTexture}
        />
      </Sphere>
      
      {selectedPoint && (
        <mesh position={selectedPoint.multiplyScalar(1.02)}>
          <sphereGeometry args={[0.02]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      )}
    </group>
  )
}