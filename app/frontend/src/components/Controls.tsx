import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Sun, Settings } from 'lucide-react'
import { Slider } from './ui/slider'
import { Button } from './ui/button'
import { useAppStore } from '@/lib/state'

interface ControlsProps {
  onSunIntensityChange?: (intensity: number) => void
}

export default function Controls({ onSunIntensityChange }: ControlsProps) {
  const { t } = useTranslation()
  const { settings, updateSettings } = useAppStore()

  useEffect(() => {
    onSunIntensityChange?.(settings.sunIntensity / 100)
  }, [settings.sunIntensity, onSunIntensityChange])

  const handleSunIntensityChange = (value: number[]) => {
    const intensity = value[0]
    updateSettings({ sunIntensity: intensity })
  }

  const handleLODChange = () => {
    const lodCycle = { low: 'medium', medium: 'high', high: 'low' } as const
    updateSettings({ starLOD: lodCycle[settings.starLOD] })
  }

  return (
    <div className="fixed bottom-4 left-4 z-20 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-gray-700 text-white min-w-80">
      <div className="space-y-4">
        {/* Sun intensity slider */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-yellow-400" />
            <label className="text-sm font-medium">
              {t('controls.sunlight')}: {settings.sunIntensity}%
            </label>
          </div>
          <Slider
            value={[settings.sunIntensity]}
            onValueChange={handleSunIntensityChange}
            max={100}
            min={0}
            step={1}
            className="w-full"
          />
        </div>

        {/* Level of Detail */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-blue-400" />
            <label className="text-sm font-medium">
              {t('controls.lod')}
            </label>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLODChange}
            className="text-xs border-gray-600 hover:bg-gray-700"
          >
            {t(`controls.lod.${settings.starLOD}`)}
          </Button>
        </div>
      </div>
    </div>
  )
}