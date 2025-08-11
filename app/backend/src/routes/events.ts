import express from 'express'
import { cache } from '../services/cache.js'
import { fetchMeteorShowers } from '../services/fetchers/meteor.js'
import { fetchEclipses } from '../services/fetchers/eclipses.js'
import { fetchConjunctions } from '../services/fetchers/conjunctions.js'
import { fetchComets } from '../services/fetchers/comets.js'

const router = express.Router()

export interface AstronomicalEvent {
  id: string
  title: string
  type: 'meteor_shower' | 'eclipse' | 'conjunction' | 'comet' | 'planetary_event' | 'misc'
  startUTC: string
  endUTC?: string
  description: string
  sources: string[]
  tags: string[]
}

async function getAllEvents(): Promise<AstronomicalEvent[]> {
  const cacheKey = 'all_events'
  
  let events = cache.get<AstronomicalEvent[]>(cacheKey)
  if (events) {
    return events
  }

  try {
    const [meteorShowers, eclipses, conjunctions, comets] = await Promise.all([
      fetchMeteorShowers(),
      fetchEclipses(),
      fetchConjunctions(),
      fetchComets()
    ])

    events = [
      ...meteorShowers,
      ...eclipses,
      ...conjunctions,
      ...comets
    ]

    cache.set(cacheKey, events, 24 * 3600) // Cache for 24 hours
    return events
  } catch (error) {
    console.error('Error fetching events:', error)
    
    // Return sample data as fallback
    const sampleEvents: AstronomicalEvent[] = [
      {
        id: 'perseids_2024',
        title: 'Lluvia de meteoros Perseidas',
        type: 'meteor_shower',
        startUTC: '2024-08-11T00:00:00Z',
        endUTC: '2024-08-13T23:59:59Z',
        description: 'Una de las lluvias de meteoros más espectaculares del año, con hasta 100 meteoros por hora en su pico.',
        sources: ['https://www.imo.net/perseids'],
        tags: ['visible', 'peak-august']
      },
      {
        id: 'jupiter_venus_conjunction',
        title: 'Conjunción Júpiter-Venus',
        type: 'conjunction',
        startUTC: '2024-08-15T06:00:00Z',
        description: 'Júpiter y Venus aparecerán muy cerca en el cielo matutino, separados por menos de 1 grado.',
        sources: ['https://in-the-sky.org'],
        tags: ['morning', 'bright']
      },
      {
        id: 'saturn_opposition',
        title: 'Oposición de Saturno',
        type: 'planetary_event',
        startUTC: '2024-08-20T12:00:00Z',
        description: 'Saturno estará en su punto más cercano y brillante del año, ideal para observación telescópica.',
        sources: ['https://astronomy.com'],
        tags: ['telescope-target', 'all-night']
      }
    ]
    
    cache.set(cacheKey, sampleEvents, 3600) // Cache fallback for 1 hour
    return sampleEvents
  }
}

router.get('/', async (req, res) => {
  try {
    const events = await getAllEvents()
    res.json(events)
  } catch (error) {
    console.error('Error in /events route:', error)
    res.status(500).json({ error: 'Failed to fetch astronomical events' })
  }
})

router.get('/type/:eventType', async (req, res) => {
  try {
    const { eventType } = req.params
    const events = await getAllEvents()
    const filteredEvents = events.filter(event => event.type === eventType)
    res.json(filteredEvents)
  } catch (error) {
    console.error(`Error fetching events of type ${req.params.eventType}:`, error)
    res.status(500).json({ error: 'Failed to fetch events' })
  }
})

export default router