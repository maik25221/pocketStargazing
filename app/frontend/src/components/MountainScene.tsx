import { useRef, Suspense } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { OrbitControls, Box, Sphere, Text } from '@react-three/drei'
import { useTranslation } from 'react-i18next'
import { Mesh, TextureLoader } from 'three'
import { useAppStore } from '@/lib/state'

function Mountain() {
  const mountainRef = useRef<Mesh>(null)
  
  return (
    <group>
      {/* Ground plane */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -2, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshLambertMaterial color="#2d3748" />
      </mesh>
      
      {/* Mountain backdrop */}
      <group position={[0, -2, -20]}>
        {/* Multiple mountain peaks */}
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[(i - 4) * 6, 0, Math.random() * -5]}>
            <coneGeometry args={[2 + Math.random() * 3, 4 + Math.random() * 6, 8]} />
            <meshLambertMaterial color="#1a202c" />
          </mesh>
        ))}
      </group>
      
      {/* Simple stone/rock for zen atmosphere */}
      <group position={[0, -1.8, 2]}>
        <Box args={[0.8, 0.3, 0.6]} position={[0, 0, 0]}>
          <meshLambertMaterial color="#6b7280" />
        </Box>
      </group>
      
      {/* Small meditation stone */}
      <group position={[1.5, -1.9, 1]}>
        <Box args={[0.4, 0.2, 0.4]} position={[0, 0, 0]}>
          <meshLambertMaterial color="#9ca3af" />
        </Box>
      </group>
    </group>
  )
}

function Stars() {
  const starsRef = useRef<any>()
  
  useFrame(() => {
    if (starsRef.current) {
      starsRef.current.rotation.y += 0.0002
    }
  })
  
  const starPositions = Array.from({ length: 200 }, () => ({
    x: (Math.random() - 0.5) * 200,
    y: Math.random() * 100 + 20,
    z: (Math.random() - 0.5) * 200
  }))
  
  return (
    <group ref={starsRef}>
      {starPositions.map((pos, i) => (
        <mesh key={i} position={[pos.x, pos.y, pos.z]}>
          <sphereGeometry args={[0.1, 4, 4]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      ))}
    </group>
  )
}

interface MountainSceneProps {
  sunIntensity: number
}

export default function MountainScene({ sunIntensity }: MountainSceneProps) {
  const { t } = useTranslation()
  const { selectedLocation } = useAppStore()
  
  const sunColor = sunIntensity > 0.3 ? '#fbbf24' : '#94a3b8'
  const skyColor = sunIntensity > 0.5 ? '#3b82f6' : '#1e293b'
  
  return (
    <div className="relative w-full h-screen">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        style={{ background: `linear-gradient(to bottom, ${skyColor}, #0f172a)` }}
      >
        {/* Lighting setup */}
        <ambientLight intensity={0.2 + sunIntensity * 0.3} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={sunIntensity}
          color={sunColor}
          castShadow
        />
        <pointLight position={[0, 10, 0]} intensity={0.1} color="#a855f7" />
        
        <Suspense fallback={null}>
          <Mountain />
          <Stars />
        </Suspense>
        
        <OrbitControls
          enablePan={false}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2}
          minDistance={2}
          maxDistance={15}
          target={[0, 0, 0]}
          enableDamping
          dampingFactor={0.05}
        />
      </Canvas>
      
      {/* Location info overlay */}
      {selectedLocation && (
        <div className="absolute top-4 left-4 z-10 p-4 bg-black/50 rounded-lg backdrop-blur-sm text-white">
          <h2 className="text-lg font-semibold mb-1">{t('stargazing.title')}</h2>
          <p className="text-sm opacity-80">
            {t('stargazing.location', {
              lat: selectedLocation.lat,
              lon: selectedLocation.lon
            })}
          </p>
        </div>
      )}
    </div>
  )
}