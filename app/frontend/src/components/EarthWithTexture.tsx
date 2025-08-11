import { useRef, useState, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Sphere, useTexture } from '@react-three/drei'
import { Mesh, Vector3, Raycaster, Vector2, TextureLoader, Texture, CanvasTexture } from 'three'

interface EarthWithTextureProps {
  onLocationSelect: (lat: number, lon: number) => void
}

export function EarthWithTexture({ onLocationSelect }: EarthWithTextureProps) {
  const meshRef = useRef<Mesh>(null)
  const { camera, gl, raycaster } = useThree()
  const [selectedPoint, setSelectedPoint] = useState<Vector3 | null>(null)
  const [earthTexture, setEarthTexture] = useState<Texture | null>(null)
  
  // No usamos textura por ahora, mantenemos la esfera azul
  useEffect(() => {
    console.log('EarthWithTexture: Using solid blue color instead of texture for compatibility')
  }, [])
  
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

  // Texture state tracked for debugging

  return (
    <group>
      <Sphere
        ref={meshRef}
        args={[1, 64, 32]}
        onClick={handleClick}
      >
        <meshBasicMaterial
          color="#4169E1"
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

export function EarthFallback({ onLocationSelect }: EarthWithTextureProps) {
  const meshRef = useRef<Mesh>(null)
  const { camera, gl, raycaster } = useThree()
  const [selectedPoint, setSelectedPoint] = useState<Vector3 | null>(null)
  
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
        <meshPhongMaterial
          color="#3b82f6"
          emissive="#1e40af"
          emissiveIntensity={0.2}
          transparent
          opacity={0.9}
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