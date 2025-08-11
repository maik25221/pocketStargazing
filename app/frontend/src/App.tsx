import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import Globe from './components/Globe'
import StargazingScene from './components/StargazingScene'
import TransitionFlash from './components/TransitionFlash'
import { useAppStore } from './lib/state'

function LoadingScreen() {
  const { t } = useTranslation()
  
  return (
    <div className="w-full h-screen bg-black flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
        <p className="text-lg">{t('common.loading')}</p>
      </div>
    </div>
  )
}

export default function App() {
  const { currentScene } = useAppStore()
  
  return (
    <div className="w-full h-screen overflow-hidden">
      <Suspense fallback={<LoadingScreen />}>
        {currentScene === 'globe' ? (
          <Globe />
        ) : (
          <StargazingScene />
        )}
        
        <TransitionFlash />
      </Suspense>
    </div>
  )
}