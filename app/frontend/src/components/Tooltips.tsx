import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { VisibleStar } from '@/lib/astro/visibility'

interface TooltipsProps {
  hoveredStar: VisibleStar | null
  onConstellationHighlight?: (constellation: string | undefined) => void
}

export default function Tooltips({ hoveredStar, onConstellationHighlight }: TooltipsProps) {
  const { t } = useTranslation()
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY })
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])
  
  useEffect(() => {
    if (hoveredStar?.constellation) {
      onConstellationHighlight?.(hoveredStar.constellation)
    } else {
      onConstellationHighlight?.(undefined)
    }
  }, [hoveredStar, onConstellationHighlight])
  
  if (!hoveredStar) return null
  
  return (
    <div 
      className="fixed z-50 pointer-events-none"
      style={{
        left: mousePosition.x + 10,
        top: mousePosition.y - 10,
        transform: mousePosition.x > window.innerWidth - 200 ? 'translateX(-100%)' : 'none'
      }}
    >
      <div className="bg-black/90 text-white p-3 rounded-lg shadow-xl border border-gray-700 max-w-xs">
        <div className="text-sm font-semibold text-yellow-400 mb-1">
          {hoveredStar.name || `Star ${hoveredStar.id}`}
        </div>
        
        <div className="text-xs space-y-1">
          <div>
            {t('star.magnitude', { mag: hoveredStar.magnitude.toFixed(1) })}
          </div>
          
          {hoveredStar.distance && (
            <div>
              {t('star.distance', { dist: Math.round(hoveredStar.distance) })}
            </div>
          )}
          
          {hoveredStar.constellation && (
            <div className="text-purple-300">
              {t('star.constellation', { const: hoveredStar.constellation })}
            </div>
          )}
          
          <div className="text-gray-400 mt-2 text-xs">
            Alt: {hoveredStar.horizontal.altitude.toFixed(1)}° | 
            Az: {hoveredStar.horizontal.azimuth.toFixed(1)}°
          </div>
        </div>
      </div>
    </div>
  )
}