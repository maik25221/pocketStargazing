import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/state'

export default function TransitionFlash() {
  const { isTransitioning } = useAppStore()
  const [animationPhase, setAnimationPhase] = useState<'idle' | 'flash' | 'fadeToBlack' | 'fadeFromBlack'>('idle')

  useEffect(() => {
    if (isTransitioning) {
      // Phase 1: Flash white
      setAnimationPhase('flash')
      
      setTimeout(() => {
        // Phase 2: Fade to black
        setAnimationPhase('fadeToBlack')
        
        setTimeout(() => {
          // Phase 3: Fade from black (happens after scene change)
          setAnimationPhase('fadeFromBlack')
          
          setTimeout(() => {
            // Phase 4: Return to idle
            setAnimationPhase('idle')
          }, 800) // Fade in duration
          
        }, 400) // Fade to black duration
        
      }, 200) // Flash duration
    }
  }, [isTransitioning])

  if (animationPhase === 'idle') {
    return null
  }

  const getOverlayStyle = () => {
    switch (animationPhase) {
      case 'flash':
        return {
          backgroundColor: 'white',
          opacity: 1,
          transition: 'opacity 0.2s ease-out'
        }
      case 'fadeToBlack':
        return {
          backgroundColor: 'black',
          opacity: 1,
          transition: 'all 0.4s ease-in-out'
        }
      case 'fadeFromBlack':
        return {
          backgroundColor: 'black',
          opacity: 0,
          transition: 'opacity 0.8s ease-out'
        }
      default:
        return {
          backgroundColor: 'transparent',
          opacity: 0
        }
    }
  }

  return (
    <div 
      className="fixed inset-0 z-50 pointer-events-none"
      style={getOverlayStyle()}
    />
  )
}