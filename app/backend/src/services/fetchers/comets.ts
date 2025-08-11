import { AstronomicalEvent } from '../../routes/events.js'

export async function fetchComets(): Promise<AstronomicalEvent[]> {
  // In a real implementation, this would fetch from comet tracking APIs
  // For now, return sample data
  
  const comets: AstronomicalEvent[] = [
    {
      id: 'comet_c2023_a3',
      title: 'Cometa C/2023 A3 (Tsuchinshan-ATLAS)',
      type: 'comet',
      startUTC: '2024-08-01T00:00:00Z',
      endUTC: '2024-11-30T23:59:59Z',
      description: 'Cometa potencialmente espectacular, posiblemente visible a simple vista durante su máximo acercamiento en octubre. Mejor observación durante el amanecer.',
      sources: ['https://cometwatch.co.uk', 'https://theskylive.com/comets'],
      tags: ['potentially-bright', 'morning-sky', 'tsuchinshan-atlas', 'perihelion-october']
    },
    {
      id: 'comet_12p_pons_brooks',
      title: 'Cometa 12P/Pons-Brooks',
      type: 'comet',
      startUTC: '2024-07-15T00:00:00Z',
      endUTC: '2024-10-15T23:59:59Z',
      description: 'Cometa periódico de 71 años conocido como el "Cometa Diablo" por sus brotes de brillo impredecibles. Visible con binoculares.',
      sources: ['https://in-the-sky.org/comets.php'],
      tags: ['periodic', 'devil-comet', 'binoculars-needed', 'unpredictable-brightness']
    },
    {
      id: 'comet_c2024_g3',
      title: 'Cometa C/2024 G3 (ATLAS)',
      type: 'comet',
      startUTC: '2024-12-01T00:00:00Z',
      endUTC: '2025-02-28T23:59:59Z',
      description: 'Nuevo cometa descubierto por ATLAS, alcanzará su perihelio en enero de 2025. Magnitud estimada entre 6-8, visible con binoculares.',
      sources: ['https://www.minorplanetcenter.net'],
      tags: ['newly-discovered', 'winter-comet', 'atlas-discovery', 'binoculars-recommended']
    },
    {
      id: 'comet_104p_kowal',
      title: 'Cometa 104P/Kowal',
      type: 'comet',
      startUTC: '2024-09-01T00:00:00Z',
      endUTC: '2024-12-31T23:59:59Z',
      description: 'Cometa de período corto (5.9 años) descubierto por Charles Kowal. Aunque débil, es un objetivo interesante para astrofotografía.',
      sources: ['https://cometography.com'],
      tags: ['short-period', 'kowal', 'astrophotography-target', 'faint']
    },
    {
      id: 'comet_c2024_s1',
      title: 'Cometa C/2024 S1 (NEOWISE)',
      type: 'comet',
      startUTC: '2024-11-15T00:00:00Z',
      endUTC: '2025-01-15T23:59:59Z',
      description: 'Cometa descubierto recientemente por la misión NEOWISE. Trayectoria parabólica sugiere que podría ser su primera visita al sistema solar interior.',
      sources: ['https://cneos.jpl.nasa.gov/'],
      tags: ['neowise-discovery', 'first-visit', 'parabolic-orbit', 'telescope-needed']
    }
  ]
  
  return comets
}