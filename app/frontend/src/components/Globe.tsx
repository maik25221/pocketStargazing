import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '@/lib/state'
import { Button } from './ui/button'
import SimpleStars from './SimpleStars'
import AudioController from './AudioController'
import { EarthWithDreiTexture } from './EarthWithDreiTexture'

interface GlobeProps {
  onLocationSelect: (lat: number, lon: number) => void
}

function StaticEarth({ onLocationSelect }: GlobeProps) {
  return (
    <group rotation={[Math.PI, Math.PI * 0.1, 0]} scale={[-1, 1, 1]}>
      <Suspense fallback={
        <mesh>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#4169E1" />
        </mesh>
      }>
        <EarthWithDreiTexture onLocationSelect={onLocationSelect} />
      </Suspense>
    </group>
  )
}

export default function Globe() {
  const { t } = useTranslation()
  const { selectedLocation, setLocation, setScene, setTransitioning } = useAppStore()
  
  const handleLocationSelect = (lat: number, lon: number) => {
    const location = {
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4)),
      name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`
    }
    setLocation(location)
  }
  
  const handleProceed = () => {
    if (selectedLocation) {
      setTransitioning(true)
      setTimeout(() => {
        setScene('stargazing')
        setTransitioning(false)
      }, 2000)
    }
  }

  return (
    <div className="relative w-full h-screen bg-black">
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 4], fov: 60 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 3, 5]} intensity={1.2} castShadow />
          <hemisphereLight color="#ffffff" groundColor="#444444" intensity={0.3} />
          <SimpleStars count={500} radius={25} />
          <StaticEarth onLocationSelect={handleLocationSelect} />
          <OrbitControls 
            enablePan={false}
            minDistance={2}
            maxDistance={5}
            enableDamping
            dampingFactor={0.1}
          />
        </Canvas>
      </div>
      
      <div className="absolute top-8 left-8 z-10 text-white">
        <h1 className="text-3xl font-bold mb-2">{t('globe.title')}</h1>
        <p className="text-lg opacity-80">{t('globe.instruction')}</p>
        {selectedLocation && (
          <div className="mt-4 p-4 bg-black/50 rounded-lg backdrop-blur-sm">
            <p className="mb-2">
              {t('stargazing.location', { 
                lat: selectedLocation.lat, 
                lon: selectedLocation.lon 
              })}
            </p>
            <Button onClick={handleProceed}>
              {t('globe.select')}
            </Button>
          </div>
        )}
      </div>
      
      <AudioController />
    </div>
  )
}