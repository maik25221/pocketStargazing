# 🌟 Pocket Stargazing

Una aplicación web full-stack para visualizar eventos del cielo nocturno y explorar el firmamento con una escena 3D interactiva.

## ✨ Características

### 🌍 Experiencia Global
- **Globo interactivo**: Rota la Tierra y selecciona cualquier ubicación
- **Transición cinematográfica**: Animación fluida del espacio a la escena local
- **Ambiente zen**: Montaña low-poly con tumbona y mesa de noche

### 🌌 Cielo Nocturno Realista
- **Cúpula celeste**: Media esfera con estrellas, constelaciones y planetas
- **Cálculos astronómicos precisos**: Conversión RA/Dec → Alt/Az
- **Visibilidad realista**: Solo muestra objetos sobre el horizonte
- **Constelaciones interactivas**: Líneas IAU y figuras estilizadas

### 🌟 Interacciones Avanzadas
- **Tooltips informativos**: Hover sobre estrellas muestra datos astronómicos
- **Resaltado dinámico**: Las constelaciones se iluminan al pasar el ratón
- **Controles de cámara**: Órbita y zoom limitados a la cúpula celeste

### 📅 Eventos Astronómicos
- **Sidebar completo**: Lista de eventos actuales y próximos
- **Múltiples tipos**: Lluvias de meteoros, eclipses, conjunciones, cometas
- **Búsqueda y filtrado**: Encuentra eventos por texto o etiquetas
- **Fuentes verificadas**: Enlaces a recursos astronómicos oficiales

### 🎛️ Controles Personalizables
- **Slider de luz solar**: Atenúa/apaga el sol para mejor visibilidad estelar
- **Audio ambiente**: Sonidos de la naturaleza (toggle on/off)
- **Niveles de detalle**: Low/Medium/High para rendimiento óptimo
- **Persistencia**: Configuraciones guardadas en localStorage

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **Three.js** vía **react-three-fiber** + **@react-three/drei**
- **TailwindCSS** + **shadcn/ui** para UI moderna
- **Zustand** para gestión de estado
- **i18next** para internacionalización (ES/EN)

### Backend
- **Node.js** + **Express** + **TypeScript**
- **Astronomy Engine** para cálculos de efemérides
- **Sistema de cache** en memoria para optimización
- **APIs RESTful** para eventos, catálogos y posiciones planetarias

### Hosting Recomendado
- **Frontend**: GitHub Pages / Vercel / Netlify
- **Backend**: Cloudflare Workers / Render / Vercel Functions

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ 
- npm/yarn/pnpm

### Configuración Completa

```bash
# Clonar repositorio
git clone <repo-url>
cd pocket-stargazing

# Instalar dependencias (workspace root)
npm run install:all

# Variables de entorno (frontend)
cp app/frontend/.env.example app/frontend/.env.local
# Editar VITE_API_URL=http://localhost:3001

# Variables de entorno (backend)
cp app/backend/.env.example app/backend/.env
# Configurar PORT y otros parámetros si es necesario
```

### Desarrollo

```bash
# Ejecutar ambos servicios simultáneamente
npm run dev

# O por separado:
npm run dev:frontend  # http://localhost:3000
npm run dev:backend   # http://localhost:3001
```

### Producción

```bash
# Build completo
npm run build

# Solo frontend
npm run build:frontend

# Solo backend  
npm run build:backend
```

## 🌐 API Endpoints

### Eventos Astronómicos
```
GET /api/events
GET /api/events/type/{eventType}
```

### Catálogo Estelar
```
GET /api/catalog/stars?lod=med
GET /api/catalog/constellations
```

### Efemérides
```
GET /api/ephemeris?lat=40.4168&lon=-3.7038&when=2024-08-11T22:00:00Z
```

## ⚡ Optimizaciones de Rendimiento

- **Instanced rendering** para miles de estrellas
- **Frustum culling** automático de Three.js
- **LOD system** configurable por usuario
- **Suspense loading** con fallbacks elegantes
- **Cache inteligente** en backend (24h eventos, 7d catálogos)

## 🎯 Criterios MVP Cumplidos

✅ **Globo interactivo** con picking de ubicación  
✅ **Transición animada** entre escenas  
✅ **Escena local 3D** con ambiente zen  
✅ **Cielo nocturno realista** para ubicación/tiempo actual  
✅ **Tooltips informativos** en estrellas  
✅ **Constelaciones interactivas** con líneas y figuras  
✅ **Sidebar de eventos** con búsqueda y filtros  
✅ **Controles de luz solar** y audio ambiente  
✅ **Internacionalización** ES/EN  
✅ **Documentación completa**  

## 📁 Estructura del Proyecto

```
/app
  /frontend/
    /src/
      /components/          # Componentes React
        Globe.tsx          # Globo terráqueo interactivo
        MountainScene.tsx  # Escena 3D local
        StarField.tsx      # Renderizado de estrellas
        Constellations.tsx # Líneas de constelaciones
        Overlays.tsx       # Figuras de constelaciones
        SidebarEvents.tsx  # Panel de eventos
        Controls.tsx       # Controles de usuario
        ui/               # Componentes shadcn/ui
      /lib/
        astro/            # Utilidades astronómicas
          coordinates.ts  # Transformaciones RA/Dec ↔ Alt/Az
          visibility.ts   # Filtros de visibilidad
        state.ts          # Store Zustand
        i18n.ts          # Configuración internacionalización
  /backend/
    /src/
      /routes/            # Endpoints API
        events.ts         # /api/events
        catalog.ts        # /api/catalog/*
        ephemeris.ts      # /api/ephemeris
      /services/
        cache.ts          # Sistema de caché
        fetchers/         # Obtención de datos externos
/docs/                   # Documentación técnica
```

## 🔄 Flujo de Datos

1. **Usuario selecciona ubicación** en Globe → Estado global
2. **Cálculo de visibilidad** → Coordenadas ecuatoriales a horizontales  
3. **Filtrado por horizonte** → Solo estrellas con altitud > 0°
4. **Renderizado 3D** → Proyección en cúpula celeste
5. **Interacciones** → Hover → Tooltips → Resaltado constelaciones
6. **Eventos** → API backend → Cache → UI sidebar

## 🚀 Próximos Pasos (Post-MVP)

- **Catálogo Hipparcos real** (100k+ estrellas)
- **Textos/imágenes constelaciones** desde APIs
- **Planetas y Luna** con fases lunares  
- **Control temporal** (fecha/hora personalizada)
- **Geolocalización automática**
- **Realidad aumentada** móvil
- **Compartir vistas** con URLs
- **Modo offline** con PWA

## 🤝 Contribuir

1. Fork del repositorio
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Añadir nueva funcionalidad'`)
4. Push a rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

MIT - ver archivo LICENSE para detalles.

## 🙏 Créditos

- **Datos astronómicos**: NASA, ESA, IAU
- **Catálogos estelares**: Hipparcos, Tycho
- **Efemérides**: Astronomy Engine, VSOP87
- **Eventos**: IMO, Eclipse Predictions, In-The-Sky.org

---

**¡Explora el cosmos desde cualquier lugar de la Tierra! 🌍✨🔭**