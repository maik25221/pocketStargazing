import { useRef, useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { Button } from './ui/button'
import { useAppStore } from '@/lib/state'

interface AudioControllerProps {
  className?: string
}

export default function AudioController({ className = "" }: AudioControllerProps) {
  const { settings, updateSettings } = useAppStore()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleCanPlay = () => {
      setIsLoaded(true)
      console.log('Audio loaded successfully')
    }

    const handlePlay = () => {
      setIsPlaying(true)
      console.log('Audio started playing')
    }

    const handlePause = () => {
      setIsPlaying(false)
      console.log('Audio paused')
    }

    const handleError = (e: any) => {
      console.error('Audio loading error:', e)
      setIsLoaded(false)
    }

    audio.addEventListener('canplay', handleCanPlay)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('error', handleError)

    return () => {
      audio.removeEventListener('canplay', handleCanPlay)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('error', handleError)
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !isLoaded) return

    if (settings.audioEnabled) {
      audio.play().catch(err => {
        console.log('Auto-play blocked, user interaction required:', err)
      })
    } else {
      audio.pause()
    }
  }, [settings.audioEnabled, isLoaded])

  const toggleAudio = () => {
    const audio = audioRef.current
    if (!audio) return

    if (settings.audioEnabled) {
      // Desactivar audio
      audio.pause()
      updateSettings({ audioEnabled: false })
    } else {
      // Activar audio
      audio.play().then(() => {
        updateSettings({ audioEnabled: true })
      }).catch(err => {
        console.log('Play failed:', err)
      })
    }
  }

  return (
    <>
      {/* HTML5 Audio Element */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        style={{ display: 'none' }}
        src="/ambient-nature.mp3"
        volume={0.3}
      />
      
      {/* Control Button */}
      <div className={`fixed top-4 right-4 z-30 ${className}`}>
        <Button
          onClick={toggleAudio}
          variant="outline"
          size="icon"
          className="bg-black/50 border-gray-600 hover:bg-black/70 backdrop-blur-sm"
          title={settings.audioEnabled ? 'Desactivar audio ambiente' : 'Activar audio ambiente'}
        >
          {settings.audioEnabled && isPlaying ? (
            <Volume2 className="h-4 w-4 text-green-400" />
          ) : (
            <VolumeX className="h-4 w-4 text-gray-400" />
          )}
        </Button>
      </div>
    </>
  )
}