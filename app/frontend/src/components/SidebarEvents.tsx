import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Search, Calendar, Star, Zap, Globe, Eye } from 'lucide-react'
import { Input } from './ui/input'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { useAppStore } from '@/lib/state'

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

interface SidebarEventsProps {
  className?: string
}

const sampleEvents: AstronomicalEvent[] = [
  {
    id: '1',
    title: 'Lluvia de meteoros Perseidas',
    type: 'meteor_shower',
    startUTC: '2024-08-11T00:00:00Z',
    endUTC: '2024-08-13T23:59:59Z',
    description: 'Una de las lluvias de meteoros más espectaculares del año, con hasta 100 meteoros por hora en su pico.',
    sources: ['https://www.imo.net/perseids'],
    tags: ['visible', 'peak-august']
  },
  {
    id: '2',
    title: 'Conjunción Júpiter-Venus',
    type: 'conjunction',
    startUTC: '2024-08-15T06:00:00Z',
    description: 'Júpiter y Venus aparecerán muy cerca en el cielo matutino, separados por menos de 1 grado.',
    sources: ['https://in-the-sky.org'],
    tags: ['morning', 'bright']
  },
  {
    id: '3',
    title: 'Cometa C/2023 A3',
    type: 'comet',
    startUTC: '2024-08-01T00:00:00Z',
    endUTC: '2024-09-30T23:59:59Z',
    description: 'Cometa potencialmente visible a simple vista durante agosto y septiembre.',
    sources: ['https://cometwatch.co.uk'],
    tags: ['binoculars-recommended', 'morning-sky']
  },
  {
    id: '4',
    title: 'Oposición de Saturno',
    type: 'planetary_event',
    startUTC: '2024-08-20T12:00:00Z',
    description: 'Saturno estará en su punto más cercano y brillante del año, ideal para observación telescópica.',
    sources: ['https://astronomy.com'],
    tags: ['telescope-target', 'all-night']
  },
  {
    id: '5',
    title: 'Lluvia de meteoros Gemínidas',
    type: 'meteor_shower',
    startUTC: '2024-12-13T00:00:00Z',
    endUTC: '2024-12-15T23:59:59Z',
    description: 'La mejor lluvia de meteoros del año, con meteoros brillantes y coloridos.',
    sources: ['https://www.imo.net/geminids'],
    tags: ['winter', 'best-shower']
  }
]

const eventIcons = {
  meteor_shower: <Zap className="h-4 w-4" />,
  eclipse: <Eye className="h-4 w-4" />,
  conjunction: <Star className="h-4 w-4" />,
  comet: <Globe className="h-4 w-4" />,
  planetary_event: <Calendar className="h-4 w-4" />,
  misc: <Star className="h-4 w-4" />
}

const eventColors = {
  meteor_shower: 'bg-orange-500/20 text-orange-300',
  eclipse: 'bg-purple-500/20 text-purple-300',
  conjunction: 'bg-blue-500/20 text-blue-300',
  comet: 'bg-green-500/20 text-green-300',
  planetary_event: 'bg-yellow-500/20 text-yellow-300',
  misc: 'bg-gray-500/20 text-gray-300'
}

function formatEventDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('es', { 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function SidebarEvents({ className }: SidebarEventsProps) {
  const { t } = useTranslation()
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [events, setEvents] = useState<AstronomicalEvent[]>(sampleEvents)
  const [filteredEvents, setFilteredEvents] = useState<AstronomicalEvent[]>(sampleEvents)

  useEffect(() => {
    const filtered = events.filter(event => 
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    setFilteredEvents(filtered)
  }, [searchTerm, events])

  if (!sidebarOpen) {
    return (
      <div className="fixed right-4 top-4 z-20">
        <Button 
          onClick={toggleSidebar}
          variant="outline"
          size="icon"
          className="bg-black/50 border-gray-600 hover:bg-black/70"
        >
          <Calendar className="h-4 w-4 text-white" />
        </Button>
      </div>
    )
  }

  return (
    <div className={`fixed right-0 top-0 h-full w-96 bg-black/90 backdrop-blur-sm border-l border-gray-700 text-white overflow-hidden flex flex-col z-20 ${className}`}>
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t('sidebar.events')}</h2>
          <Button 
            onClick={toggleSidebar}
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-white"
          >
            ×
          </Button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder={t('sidebar.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-gray-800 border-gray-600 text-white placeholder-gray-400"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredEvents.length === 0 ? (
          <div className="p-4 text-center text-gray-400">
            {t('sidebar.noEvents')}
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {filteredEvents.map((event) => (
              <div key={event.id} className="p-4 rounded-lg bg-gray-800/50 border border-gray-700 hover:bg-gray-800/70 transition-colors">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${eventColors[event.type]}`}>
                    {eventIcons[event.type]}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm mb-1 leading-tight">
                      {event.title}
                    </h3>
                    
                    <div className="text-xs text-gray-400 mb-2">
                      <div>{formatEventDate(event.startUTC)}</div>
                      {event.endUTC && (
                        <div>hasta {formatEventDate(event.endUTC)}</div>
                      )}
                    </div>
                    
                    <p className="text-xs text-gray-300 mb-3 line-clamp-3">
                      {event.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-xs px-2 py-0.5 border-gray-600">
                        {t(`event.${event.type}`)}
                      </Badge>
                      {event.tags.slice(0, 2).map((tag) => (
                        <Badge 
                          key={tag} 
                          variant="secondary" 
                          className="text-xs px-2 py-0.5 bg-gray-700 text-gray-300"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}