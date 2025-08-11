import { AstronomicalEvent } from '../../routes/events.js'

export async function fetchConjunctions(): Promise<AstronomicalEvent[]> {
  // In a real implementation, this would calculate or fetch planetary conjunctions
  // For now, return sample data
  
  const conjunctions: AstronomicalEvent[] = [
    {
      id: 'jupiter_venus_2024_08',
      title: 'Conjunción Júpiter-Venus',
      type: 'conjunction',
      startUTC: '2024-08-15T06:00:00Z',
      description: 'Júpiter y Venus aparecerán muy cerca en el cielo matutino, separados por menos de 1 grado. Mejor observación antes del amanecer.',
      sources: ['https://in-the-sky.org', 'https://skyandtelescope.org'],
      tags: ['morning', 'bright', 'close-approach', 'pre-dawn']
    },
    {
      id: 'mars_saturn_2024_09',
      title: 'Conjunción Marte-Saturno',
      type: 'conjunction',
      startUTC: '2024-09-03T21:30:00Z',
      description: 'Marte pasará muy cerca de Saturno en la constelación de Acuario. Separación mínima de aproximadamente 0.5 grados.',
      sources: ['https://in-the-sky.org'],
      tags: ['evening', 'aquarius', 'red-planet', 'ringed-planet']
    },
    {
      id: 'venus_mercury_2024_10',
      title: 'Conjunción Venus-Mercurio',
      type: 'conjunction',
      startUTC: '2024-10-22T18:45:00Z',
      description: 'Venus y Mercurio se acercarán en el cielo vespertino. Mercurio será difícil de observar debido a su proximidad al Sol.',
      sources: ['https://astronomy.com'],
      tags: ['evening', 'twilight', 'challenging', 'inner-planets']
    },
    {
      id: 'moon_jupiter_2024_11',
      title: 'Conjunción Luna-Júpiter',
      type: 'conjunction',
      startUTC: '2024-11-17T02:15:00Z',
      description: 'La Luna creciente pasará muy cerca de Júpiter, ofreciendo una hermosa vista telescópica de ambos objetos.',
      sources: ['https://skyandtelescope.org'],
      tags: ['crescent-moon', 'jupiter', 'telescope-target', 'late-night']
    },
    {
      id: 'great_conjunction_preview',
      title: 'Aproximación Júpiter-Saturno',
      type: 'conjunction',
      startUTC: '2024-12-15T20:00:00Z',
      description: 'Aunque no tan espectacular como la Gran Conjunción de 2020, Júpiter y Saturno volverán a acercarse visualmente.',
      sources: ['https://astronomy.com'],
      tags: ['jupiter', 'saturn', 'gas-giants', 'bicentennial-cycle']
    }
  ]
  
  return conjunctions
}