import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

const resources = {
  es: {
    translation: {
      // Navigation
      'nav.globe': 'Globo',
      'nav.stargazing': 'Observación',
      
      // Globe scene
      'globe.title': 'Selecciona tu ubicación',
      'globe.instruction': 'Arrastra para rotar la Tierra y luego haz clic en cualquier punto',
      'globe.select': 'Seleccionar ubicación',
      
      // Stargazing scene
      'stargazing.title': 'Cielo nocturno',
      'stargazing.location': 'Ubicación: {{lat}}, {{lon}}',
      
      // Controls
      'controls.sunlight': 'Intensidad solar',
      'controls.ambient': 'Audio ambiente',
      'controls.lod': 'Nivel de detalle',
      'controls.lod.low': 'Bajo',
      'controls.lod.medium': 'Medio',
      'controls.lod.high': 'Alto',
      
      // Sidebar
      'sidebar.events': 'Eventos astronómicos',
      'sidebar.search': 'Buscar eventos...',
      'sidebar.noEvents': 'No hay eventos disponibles',
      
      // Star info
      'star.magnitude': 'Magnitud: {{mag}}',
      'star.distance': 'Distancia: {{dist}} años luz',
      'star.constellation': 'Constelación: {{const}}',
      
      // Event types
      'event.meteor_shower': 'Lluvia de meteoros',
      'event.eclipse': 'Eclipse',
      'event.conjunction': 'Conjunción',
      'event.comet': 'Cometa',
      'event.planetary_event': 'Evento planetario',
      'event.misc': 'Otro',
      
      // Common
      'common.loading': 'Cargando...',
      'common.error': 'Error',
      'common.close': 'Cerrar',
    }
  },
  en: {
    translation: {
      // Navigation
      'nav.globe': 'Globe',
      'nav.stargazing': 'Stargazing',
      
      // Globe scene
      'globe.title': 'Select your location',
      'globe.instruction': 'Drag to rotate Earth, then click anywhere on the surface',
      'globe.select': 'Select location',
      
      // Stargazing scene
      'stargazing.title': 'Night sky',
      'stargazing.location': 'Location: {{lat}}, {{lon}}',
      
      // Controls
      'controls.sunlight': 'Sunlight intensity',
      'controls.ambient': 'Ambient audio',
      'controls.lod': 'Level of detail',
      'controls.lod.low': 'Low',
      'controls.lod.medium': 'Medium',
      'controls.lod.high': 'High',
      
      // Sidebar
      'sidebar.events': 'Astronomical events',
      'sidebar.search': 'Search events...',
      'sidebar.noEvents': 'No events available',
      
      // Star info
      'star.magnitude': 'Magnitude: {{mag}}',
      'star.distance': 'Distance: {{dist}} light years',
      'star.constellation': 'Constellation: {{const}}',
      
      // Event types
      'event.meteor_shower': 'Meteor shower',
      'event.eclipse': 'Eclipse',
      'event.conjunction': 'Conjunction',
      'event.comet': 'Comet',
      'event.planetary_event': 'Planetary event',
      'event.misc': 'Other',
      
      // Common
      'common.loading': 'Loading...',
      'common.error': 'Error',
      'common.close': 'Close',
    }
  }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'es',
    lng: 'es',
    
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n