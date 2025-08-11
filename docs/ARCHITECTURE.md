# 🏗️ Arquitectura - Pocket Stargazing

Este documento describe la arquitectura técnica, decisiones de diseño y patrones implementados.

## 📋 Visión General

### Stack de Tecnologías

```mermaid
graph TB
    User[Usuario] --> FE[Frontend React]
    FE --> API[Backend API]
    API --> Cache[Cache en Memoria]
    API --> External[APIs Externas]
    
    subgraph "Frontend"
        React[React 18 + TS]
        Three[Three.js + R3F]
        UI[TailwindCSS + shadcn/ui]
        State[Zustand Store]
        i18n[i18next]
    end
    
    subgraph "Backend"
        Express[Express + TS]
        Astro[Astronomy Engine]
        Fetchers[Data Fetchers]
        Cache
    end
```

### Principios Arquitectónicos

1. **Separation of Concerns**: Frontend/Backend separados
2. **Component-Based**: UI modular y reutilizable  
3. **Declarative 3D**: react-three-fiber para Three.js
4. **Reactive State**: Zustand para gestión estado
5. **Performance First**: LOD, caching, lazy loading
6. **I18n Ready**: Multiidioma desde MVP

## 🎨 Arquitectura Frontend

### Jerarquía de Componentes

```
App
├── Globe (Escena globo)
│   ├── RotatingEarth
│   └── LocationPicker
│
├── StargazingScene (Escena principal)
│   ├── Canvas (Three.js)
│   │   ├── MountainScene
│   │   ├── SkyDome  
│   │   ├── StarField
│   │   ├── Constellations
│   │   ├── Overlays
│   │   └── OrbitControls
│   │
│   ├── UI Overlays
│   │   ├── Tooltips
│   │   ├── Controls
│   │   └── SidebarEvents
│   │
│   └── TransitionFlash
│
└── Shared Components
    └── ui/ (shadcn/ui)
```

### Gestión de Estado

```typescript
// Zustand Store Architecture
interface AppState {
  // Scene Management
  currentScene: 'globe' | 'stargazing'
  isTransitioning: boolean
  
  // User Selection
  selectedLocation: Location | null
  
  // App Settings (Persisted)
  settings: {
    sunIntensity: number
    audioEnabled: boolean  
    starLOD: 'low' | 'medium' | 'high'
    language: 'es' | 'en'
  }
  
  // UI State
  sidebarOpen: boolean
  
  // Actions
  setScene: (scene) => void
  setLocation: (location) => void
  updateSettings: (settings) => void
}
```

### Renderizado 3D

#### Three.js Scene Graph
```
Scene
├── AmbientLight (0.2 + sunIntensity * 0.3)
├── DirectionalLight (sunIntensity, color based on time)
├── PointLight (purple accent, low intensity)
│
├── Environment Group
│   ├── Ground Plane (mountain base)
│   ├── Mountain Meshes (multiple cones)
│   ├── Chair (box geometry)
│   └── Table (box geometry + legs)
│
├── Sky Group  
│   ├── SkyDome (hemisphere, shader material)
│   ├── StarField (instanced points/geometry)
│   ├── ConstellationLines (LineSegments)
│   └── Overlays (planes with textures)
│
└── Camera + Controls (OrbitControls)
```

#### Performance Optimizations

**Level of Detail (LOD)**
```typescript
const starCounts = {
  low: 1000,     // Mobile/low-end
  medium: 5000,  // Desktop default  
  high: 10000    // High-end systems
}
```

**Instanced Rendering**
```typescript
// StarField usa instanced Points geometry
<Points geometry={instancedGeometry}>
  <PointMaterial 
    vertexColors 
    sizeAttenuation={false}
    transparent
  />
</Points>
```

**Frustum Culling**
- Automático por Three.js
- Constelaciones solo renderizan líneas visibles

## ⚙️ Arquitectura Backend

### API Structure

```
/api
├── /events
│   ├── GET /              # Todos los eventos
│   └── GET /type/:type    # Por tipo
│
├── /catalog  
│   ├── GET /stars?lod=med # Catálogo estelar
│   └── GET /constellations # Datos constelaciones
│
└── /ephemeris
    └── GET /?lat&lon&when # Posiciones planetarias
```

### Capas de Servicio

```typescript
// Service Layer Architecture
┌─────────────────┐
│   Routes        │ ← Express routes (thin layer)
├─────────────────┤
│   Services      │ ← Business logic
├─────────────────┤  
│   Data Access   │ ← Fetchers + Cache
├─────────────────┤
│   External APIs │ ← IMO, NASA, JPL
└─────────────────┘
```

### Cache Strategy

```typescript
interface CacheConfig {
  events: 24 * 3600,        // 24 horas
  catalog: 7 * 24 * 3600,   // 7 días  
  ephemeris: 3600,          // 1 hora
  constellations: 30 * 24 * 3600 // 30 días
}
```

**Cache Implementation**
- In-memory cache (production)
- Redis/KV stores (escalable)
- Cleanup automático cada 10 minutos

## 🌌 Cálculos Astronómicos

### Transformaciones Coordenadas

```
Ecuatorial (RA/Dec) → Horizontal (Alt/Az)

1. Calculate Julian Day
2. Get Local Sidereal Time  
3. Compute Hour Angle
4. Apply spherical trigonometry
5. Filter altitude > 0°
```

#### Pipeline de Visibilidad

```typescript
// Visibility Pipeline
Star[] 
  → filterByMagnitude(limitingMag)
  → equatorialToHorizontal(location, time)  
  → filterVisible(altitude > 0°)
  → projectToSkyDome(radius=140)
  → VisibleStar[]
```

### Algoritmos Clave

**Julian Day Calculation**
```typescript
function getJulianDay(date: Date): number {
  // Gregorian calendar → Julian Day Number
  // Accurate for modern dates (1583+)
}
```

**Local Sidereal Time**
```typescript
function getLocalSiderealTime(longitude: number): number {
  // Greenwich ST + longitude correction
  // Accounts for Earth's rotation vs stars
}
```

**Solar Position** 
```typescript  
function getSolarPosition(location, date): HorizontalCoordinates {
  // Low-precision solar algorithm
  // ±1° accuracy (sufficient for lighting)
}
```

## 🎯 Patrones de Diseño

### Frontend Patterns

**Component Composition**
```typescript
// Composable 3D components
<StargazingScene>
  <SkyDome sunIntensity={0.5} />
  <StarField stars={stars} onHover={setHovered} />
  <Constellations highlighted="Orion" />
</StargazingScene>
```

**Render Props Pattern**
```typescript
// Flexible tooltip positioning
<Tooltips>
  {({ hoveredStar }) => (
    hoveredStar && <StarInfo star={hoveredStar} />
  )}
</Tooltips>
```

**Custom Hooks**
```typescript
// Reusable astronomy logic
const { visibleStars, sunPosition } = useAstronomy(location, date)
const { loading, events } = useEvents()
```

### Backend Patterns

**Repository Pattern**
```typescript
interface EventRepository {
  findAll(): Promise<AstronomicalEvent[]>
  findByType(type: string): Promise<AstronomicalEvent[]>
}

class CachedEventRepository implements EventRepository {
  constructor(private cache: Cache, private fetchers: Fetcher[]) {}
}
```

**Factory Pattern**
```typescript
class FetcherFactory {
  static create(type: EventType): EventFetcher {
    switch(type) {
      case 'meteor': return new MeteorFetcher()
      case 'eclipse': return new EclipseFetcher()
    }
  }
}
```

**Observer Pattern**
```typescript
// Cache invalidation
cache.on('expired', (key) => {
  logger.info(`Cache expired: ${key}`)
  fetcherManager.refresh(key)
})
```

## 🔄 Data Flow

### User Interaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant G as Globe
    participant S as Store  
    participant SC as StargazingScene
    participant API as Backend
    
    U->>G: Click location
    G->>S: setLocation(lat, lon)
    S->>SC: Location updated
    SC->>SC: Calculate visible stars
    SC->>API: GET /ephemeris?lat&lon
    API-->>SC: Sun/planet positions
    SC->>SC: Render 3D scene
```

### Star Hover Flow

```mermaid
sequenceDiagram
    participant SF as StarField
    participant T as Tooltips  
    participant C as Constellations
    
    SF->>SF: Mouse over star
    SF->>T: setHoveredStar(star)
    T->>T: Show tooltip
    T->>C: setHighlighted(constellation)
    C->>C: Highlight lines + overlay
```

## 📊 Performance Considerations

### Frontend Optimizations

**Bundle Splitting**
```typescript
// Lazy load heavy components
const StargazingScene = lazy(() => import('./StargazingScene'))
const Globe = lazy(() => import('./Globe'))
```

**Memory Management**
```typescript
useEffect(() => {
  // Cleanup Three.js resources
  return () => {
    geometry.dispose()
    material.dispose()
    texture.dispose()
  }
}, [])
```

**Render Optimization**
```typescript
// Limit camera update frequency  
<OrbitControls enableDamping dampingFactor={0.05} />

// Use useFrame sparingly
useFrame((state, delta) => {
  if (delta < 0.016) return // Skip if < 60fps
})
```

### Backend Optimizations

**Response Compression**
```typescript
app.use(compression({
  threshold: 1024,
  filter: (req, res) => req.headers['accept-encoding']?.includes('gzip')
}))
```

**Pagination for Large Datasets**
```typescript
GET /api/catalog/stars?page=1&limit=1000&lod=high
```

**Concurrent Fetching**
```typescript
const [meteors, eclipses, conjunctions] = await Promise.all([
  fetchMeteorShowers(),
  fetchEclipses(), 
  fetchConjunctions()
])
```

## 🔧 Configuration Management

### Environment Variables

**Frontend**
```env
VITE_API_URL=http://localhost:3001
VITE_SENTRY_DSN=https://...
VITE_GOOGLE_ANALYTICS=GA-...
```

**Backend**
```env
NODE_ENV=production
PORT=3001
CORS_ORIGIN=https://pocket-stargazing.com
CACHE_TTL_EVENTS=86400
NASA_API_KEY=YOUR_KEY
```

### Feature Flags
```typescript
const features = {
  REAL_TIME_UPDATES: process.env.NODE_ENV === 'production',
  AUDIO_ENABLED: true,
  CONSTELLATION_FIGURES: true,
  PLANETARY_OVERLAYS: false // Future feature
}
```

## 🚀 Escalabilidad

### Horizontal Scaling

**Frontend**
- CDN estático (CloudFlare, AWS CloudFront)
- Multi-region deployment
- Progressive Web App (PWA)

**Backend**
- Stateless API servers
- Shared cache (Redis Cluster)  
- Load balancer (Nginx, CloudFlare)

### Vertical Scaling

**Star Catalog**
- Spatial indexing (R-tree)
- Magnitude-based filtering
- Region-based chunking

**Real-time Features**
- WebSocket connections (future)
- Event streaming (SSE)
- Background job processing

## 📈 Monitoring & Analytics

### Performance Metrics
```typescript
// Custom performance tracking
performance.mark('star-calculation-start')
calculateVisibleStars(location)
performance.mark('star-calculation-end')

const duration = performance.measure(
  'star-calculation', 
  'star-calculation-start',
  'star-calculation-end'
)
```

### Error Tracking
```typescript
// Global error boundary
<ErrorBoundary 
  fallback={<ErrorFallback />}
  onError={(error, errorInfo) => {
    console.error('3D Scene Error:', error)
    // Send to Sentry/LogRocket
  }}
>
  <StargazingScene />
</ErrorBoundary>
```

### User Analytics
- Scene transition time
- Most viewed constellations  
- Popular locations
- Feature usage (audio, LOD settings)

---

**Una arquitectura sólida es la base de una experiencia estelar fluida 🏗️✨**