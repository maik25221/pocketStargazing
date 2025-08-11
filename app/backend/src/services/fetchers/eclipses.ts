import { AstronomicalEvent } from '../../routes/events.js'

export async function fetchEclipses(): Promise<AstronomicalEvent[]> {
  // In a real implementation, this would fetch from NASA eclipse APIs
  // For now, return sample data
  
  const eclipses: AstronomicalEvent[] = [
    {
      id: 'lunar_eclipse_2024_09',
      title: 'Eclipse lunar parcial',
      type: 'eclipse',
      startUTC: '2024-09-18T02:41:00Z',
      endUTC: '2024-09-18T06:47:00Z',
      description: 'Eclipse lunar parcial visible desde Europa, África, Asia y Australia. La Luna pasará por la umbra de la Tierra.',
      sources: ['https://eclipse.gsfc.nasa.gov/lunar.html', 'https://www.timeanddate.com/eclipse/lunar/2024-september-18'],
      tags: ['partial', 'lunar', 'visible-europe', 'visible-africa', 'visible-asia']
    },
    {
      id: 'solar_eclipse_2024_10',
      title: 'Eclipse solar anular',
      type: 'eclipse',
      startUTC: '2024-10-02T18:42:00Z',
      endUTC: '2024-10-02T22:47:00Z',
      description: 'Eclipse solar anular visible desde el sur de Chile y Argentina. "Anillo de fuego" durante la fase de totalidad.',
      sources: ['https://eclipse.gsfc.nasa.gov/solar.html'],
      tags: ['annular', 'solar', 'chile', 'argentina', 'ring-of-fire']
    },
    {
      id: 'lunar_eclipse_2025_03',
      title: 'Eclipse lunar total',
      type: 'eclipse',
      startUTC: '2025-03-14T05:09:00Z',
      endUTC: '2025-03-14T08:47:00Z',
      description: 'Eclipse lunar total visible desde América, Europa occidental y África occidental. La Luna adquirirá un color rojizo característico.',
      sources: ['https://eclipse.gsfc.nasa.gov/lunar.html'],
      tags: ['total', 'lunar', 'blood-moon', 'visible-americas', 'visible-europe']
    },
    {
      id: 'solar_eclipse_2025_09',
      title: 'Eclipse solar parcial',
      type: 'eclipse',
      startUTC: '2025-09-21T19:30:00Z',
      endUTC: '2025-09-21T23:54:00Z',
      description: 'Eclipse solar parcial visible desde Nueva Zelanda y el sur del Océano Pacífico.',
      sources: ['https://eclipse.gsfc.nasa.gov/solar.html'],
      tags: ['partial', 'solar', 'new-zealand', 'pacific-ocean']
    }
  ]
  
  return eclipses
}