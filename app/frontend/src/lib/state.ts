import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Location {
  lat: number
  lon: number
  name?: string
}

export interface AppSettings {
  sunIntensity: number
  audioEnabled: boolean
  starLOD: 'low' | 'medium' | 'high'
  language: 'es' | 'en'
}

export interface AppState {
  // Current scene
  currentScene: 'globe' | 'stargazing'
  isTransitioning: boolean
  
  // Location
  selectedLocation: Location | null
  
  // Settings
  settings: AppSettings
  
  // UI state
  sidebarOpen: boolean
  
  // Actions
  setScene: (scene: 'globe' | 'stargazing') => void
  setTransitioning: (transitioning: boolean) => void
  setLocation: (location: Location) => void
  updateSettings: (settings: Partial<AppSettings>) => void
  toggleSidebar: () => void
}

const defaultSettings: AppSettings = {
  sunIntensity: 50,
  audioEnabled: false,
  starLOD: 'medium',
  language: 'es'
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentScene: 'globe',
      isTransitioning: false,
      selectedLocation: null,
      settings: defaultSettings,
      sidebarOpen: true,

      setScene: (scene) => set({ currentScene: scene }),
      
      setTransitioning: (transitioning) => set({ isTransitioning: transitioning }),
      
      setLocation: (location) => set({ selectedLocation: location }),
      
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        })),
      
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    {
      name: 'pocket-stargazing-storage',
      partialize: (state) => ({
        selectedLocation: state.selectedLocation,
        settings: state.settings,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
)