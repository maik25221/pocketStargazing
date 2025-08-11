import { useState, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import MountainScene from './MountainScene'
import SkyDome from './SkyDome'
import StarField from './StarField'
import Constellations, { createSampleStarsWithIds, sampleConstellations } from './Constellations'
import Overlays from './Overlays'
import Tooltips from './Tooltips'
import Controls from './Controls'
import SidebarEvents from './SidebarEvents'
import AudioController from './AudioController'
import { useAppStore } from '@/lib/state'
import { VisibleStar } from '@/lib/astro/visibility'

export default function StargazingScene() {
  const { settings } = useAppStore()
  const [sunIntensity, setSunIntensity] = useState(settings.sunIntensity / 100)
  const [hoveredStar, setHoveredStar] = useState<VisibleStar | null>(null)
  const [highlightedConstellation, setHighlightedConstellation] = useState<string | undefined>()
  
  const sampleStars = createSampleStarsWithIds()
  
  return (
    <div className="relative w-full h-screen bg-black">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Suspense fallback={null}>
          {/* Sky and environment */}
          <SkyDome sunIntensity={sunIntensity} />
          
          {/* Mountain scene (ground level) */}
          <MountainScene sunIntensity={sunIntensity} />
          
          {/* Stars and celestial objects */}
          <StarField 
            stars={sampleStars} 
            sunIntensity={sunIntensity}
            onStarHover={setHoveredStar}
          />
          
          {/* Constellation lines */}
          <Constellations 
            stars={sampleStars}
            constellations={sampleConstellations}
            highlightedConstellation={highlightedConstellation}
          />
          
          {/* Constellation figure overlays */}
          <Overlays 
            stars={sampleStars}
            highlightedConstellation={highlightedConstellation}
          />
          
          {/* Camera controls */}
          <OrbitControls
            enablePan={false}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2.2} // Limit to above horizon
            minDistance={3}
            maxDistance={20}
            target={[0, 0, 0]}
            enableDamping
            dampingFactor={0.05}
          />
        </Suspense>
      </Canvas>
      
      {/* UI overlays */}
      <Tooltips 
        hoveredStar={hoveredStar} 
        onConstellationHighlight={setHighlightedConstellation}
      />
      
      <Controls onSunIntensityChange={setSunIntensity} />
      <SidebarEvents />
      <AudioController />
    </div>
  )
}