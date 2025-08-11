import { AstronomicalEvent } from '../../routes/events.js'

export async function fetchMeteorShowers(): Promise<AstronomicalEvent[]> {
  // In a real implementation, this would fetch from IMO or other meteor shower APIs
  // For now, return sample data
  
  const meteorShowers: AstronomicalEvent[] = [
    {
      id: 'perseids_2024',
      title: 'Lluvia de meteoros Perseidas',
      type: 'meteor_shower',
      startUTC: '2024-08-10T00:00:00Z',
      endUTC: '2024-08-15T23:59:59Z',
      description: 'Una de las lluvias de meteoros más espectaculares del año, originada por el cometa Swift-Tuttle. Pico de actividad el 12-13 de agosto con hasta 100 meteoros por hora.',
      sources: ['https://www.imo.net/perseids', 'https://earthsky.org/astronomy-essentials/everything-you-need-to-know-perseid-meteor-shower/'],
      tags: ['visible', 'peak-august', 'swift-tuttle', 'radiant-perseus']
    },
    {
      id: 'geminids_2024',
      title: 'Lluvia de meteoros Gemínidas',
      type: 'meteor_shower',
      startUTC: '2024-12-04T00:00:00Z',
      endUTC: '2024-12-20T23:59:59Z',
      description: 'La lluvia de meteoros más consistente y prolífica del año, originada por el asteroide 3200 Phaethon. Meteoros brillantes y coloridos.',
      sources: ['https://www.imo.net/geminids', 'https://www.timeanddate.com/astronomy/meteor-shower/geminids.html'],
      tags: ['winter', 'best-shower', 'radiant-gemini', 'phaethon']
    },
    {
      id: 'quadrantids_2024',
      title: 'Lluvia de meteoros Cuadrántidas',
      type: 'meteor_shower',
      startUTC: '2024-12-28T00:00:00Z',
      endUTC: '2025-01-12T23:59:59Z',
      description: 'Lluvia de meteoros con pico muy corto pero intenso, originada por el asteroide 2003 EH1. Mejor observación antes del amanecer.',
      sources: ['https://www.imo.net/quadrantids'],
      tags: ['january', 'short-peak', 'morning-shower', 'radiant-bootes']
    },
    {
      id: 'leonids_2024',
      title: 'Lluvia de meteoros Leónidas',
      type: 'meteor_shower',
      startUTC: '2024-11-06T00:00:00Z',
      endUTC: '2024-11-30T23:59:59Z',
      description: 'Famosa por sus tormentas de meteoros cada 33 años, originada por el cometa Tempel-Tuttle. Meteoros rápidos y brillantes.',
      sources: ['https://www.imo.net/leonids'],
      tags: ['november', 'tempel-tuttle', 'radiant-leo', 'fast-meteors']
    }
  ]
  
  return meteorShowers
}