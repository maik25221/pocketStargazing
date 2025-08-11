# 📊 Fuentes de Datos - Pocket Stargazing

Este documento describe las fuentes de datos astronómicos utilizadas en la aplicación y cómo expandir el catálogo.

## 🌟 Catálogo de Estrellas

### Actual (MVP)
**Estrellas sintéticas + muestras reales**
- Cantidad: ~1,000 estrellas (LOD configurable)
- Estrellas nombradas: 10 más brillantes (Sirius, Vega, etc.)
- Datos: RA/Dec, magnitud, distancia, constelación
- Formato: JSON generado programáticamente

### Catálogos Reales Previstos

#### Hipparcos (Recomendado)
- **Fuente**: [ESA Hipparcos Catalogue](https://www.cosmos.esa.int/web/hipparcos)
- **Estrellas**: ~118,000 con paralaje precisa
- **Precisión**: ±1 mas (milliarcsecond)
- **Datos**: RA, Dec, magnitud, paralaje, movimiento propio
- **Formato**: FITS/ASCII → JSON conversion
- **Licencia**: Dominio público

```javascript
// Estructura objetivo Hipparcos
interface HipparcosStarⵄ{
  hip: number           // Número Hipparcos
  ra: number           // RA J2000 (horas)
  dec: number          // Dec J2000 (grados)
  magnitude: number    // Magnitud V
  parallax?: number    // Paralaje (mas)
  distance?: number    // Distancia (pc)
  properMotion?: {     // Movimiento propio
    ra: number         // mas/año
    dec: number        // mas/año
  }
  spectralType?: string
  name?: string
  designation?: string
}
```

#### Tycho-2 (Extensión)
- **Estrellas**: ~2.5 millones
- **Precisión**: ±60 mas
- **Uso**: Estrellas débiles, background sky

#### Gaia (Futuro)
- **Estrellas**: ~1.8 billones
- **Precisión**: ±10-100 microarcsecond
- **Desafío**: Tamaño de datos masivo

### Implementación de Catálogos

#### Conversión de Datos
```bash
# Descargar Hipparcos
wget ftp://cdsarc.u-strasbg.fr/pub/cats/I/239/hip_main.dat

# Convertir a JSON (script Python/Node.js)
python scripts/hipparcos_to_json.py hip_main.dat > catalog/hipparcos.json
```

#### Compresión y Chunking
```typescript
// División por LOD y región
interface CatalogChunk {
  region: string        // 'north_pole', 'equator', 'south_pole'
  lod: 'low' | 'med' | 'high'
  magnitude_limit: number
  stars: Star[]
}
```

## 🌌 Constelaciones

### Actual (MVP)
**Datos manuales básicos**
- Constelaciones: Ursa Major, Orion
- Líneas: Conexiones estrella-estrella
- Figuras: Formas geométricas simples

### Fuentes de Datos Oficiales

#### IAU Constellation Boundaries
- **Fuente**: [International Astronomical Union](https://www.iau.org/)
- **Archivo**: `constellation_lines.dat`
- **Formato**: Hip star ID pairs
- **Licencia**: Uso libre científico

#### Stellarium
- **Fuente**: [Stellarium constellation data](https://github.com/Stellarium/stellarium)
- **Archivos**: 
  - `constellationslines.fab` (líneas)  
  - `constellation_names.eng.fab` (nombres)
- **Licencia**: GPL v2+

#### Rey Lines (H.A. Rey)
- **Fuente**: Líneas alternativas más intuitivas
- **Uso**: Figuras más reconocibles para público general

### Figuras de Constelaciones

#### Arte Clásico
- **Fuente**: Uranometria (Bayer 1603)
- **Formato**: SVG vectorial
- **Licencia**: Dominio público (obras históricas)

#### Arte Moderno
- **Fuente**: [OpenClipart](https://openclipart.org/)
- **Estilo**: Minimalista, líneas limpias
- **Formato**: SVG optimizado para web
- **Licencia**: Creative Commons Zero

```typescript
// Estructura figuras constelaciones
interface ConstellationFigure {
  constellation: string
  svg_path?: string      // Ruta local SVG
  svg_url?: string      // URL externa
  anchor_stars: string[] // Estrellas para posicionamiento
  opacity: number       // 0.1 - 0.5 recomendado
  color: string         // Hex color
}
```

## 📅 Eventos Astronómicos

### Actual (MVP)
**Datos estáticos curados**
- Eventos: 15+ samples realistas
- Tipos: Meteoros, eclipses, conjunciones, cometas
- Fuentes: Enlaces verificados

### APIs y Fuentes Dinámicas

#### IMO (International Meteor Organization)
- **URL**: `https://www.imo.net/members/imo_vmdb/`
- **Datos**: Lluvias de meteoros, ZHR
- **Acceso**: Web scraping (términos de uso)
- **Actualización**: Anual

#### NASA Eclipse Predictions
- **URL**: `https://eclipse.gsfc.nasa.gov/eclipse.html`
- **Datos**: Eclipses solares/lunares
- **Formato**: JSON via GSFC APIs
- **Actualización**: Decades in advance

#### JPL Horizons
- **URL**: `https://ssd.jpl.nasa.gov/api/horizons.api`
- **Datos**: Posiciones planetarias, conjunciones
- **Acceso**: API REST gratuita
- **Rate limit**: Reasonable use

#### Minor Planet Center
- **URL**: `https://minorplanetcenter.net/web_service/`
- **Datos**: Cometas, asteroides
- **Formato**: JSON/XML
- **Licencia**: Uso científico libre

### Fetchers Implementation

#### Meteor Showers
```typescript
async function fetchIMOMeteorShowers(): Promise<MeteorShower[]> {
  // Web scraping IMO shower calendar
  const response = await fetch('https://www.imo.net/calendar/')
  const html = await response.text()
  return parseIMOCalendar(html)
}
```

#### Planetary Conjunctions
```typescript
async function calculateConjunctions(
  startDate: Date, 
  endDate: Date
): Promise<Conjunction[]> {
  // Calculate using astronomy-engine
  const conjunctions = []
  for (let planet1 of planets) {
    for (let planet2 of planets) {
      if (planet1 !== planet2) {
        const events = findConjunctions(planet1, planet2, startDate, endDate)
        conjunctions.push(...events)
      }
    }
  }
  return conjunctions
}
```

## 🪐 Efemérides Planetarias

### Actual (MVP)
**Astronomy Engine + cálculos simplificados**
- Planetas: Sol, Luna, 5 planetas visibles
- Precisión: ±1° (suficiente para observación amateur)
- Fuente: VSOP87 simplificado

### Librerías Astronómicas

#### Astronomy Engine (Actual)
- **Repositorio**: [astronomy-engine](https://github.com/cosinekitty/astronomy)
- **Precisión**: Excelente para fechas 1700-2200
- **Tamaño**: ~200KB minificado
- **Licencia**: MIT

#### VSOP87 Completo
- **Fuente**: [Bureau des longitudes](https://www.imcce.fr/content/medias/recherche/equipes/asd/vsop87/)
- **Precisión**: Sub-arcsecond
- **Tamaño**: ~2MB datos
- **Uso**: Aplicaciones profesionales

#### Swiss Ephemeris (Avanzado)
- **Fuente**: [Astrodienst](https://www.astro.com/swisseph/)
- **Precisión**: Máxima disponible
- **Limitación**: Licencia dual (GPL/comercial)

### Cálculos Adicionales

#### Fases Lunares
```typescript
interface LunarPhase {
  date: Date
  phase: 'new' | 'waxing_crescent' | 'first_quarter' | 'waxing_gibbous' | 
         'full' | 'waning_gibbous' | 'last_quarter' | 'waning_crescent'
  illumination: number  // 0-1
  age_days: number      // 0-29.5
}
```

#### Tiempos Crepusculares
```typescript
interface TwilightTimes {
  sunset: Date
  civil_twilight_end: Date      // -6°
  nautical_twilight_end: Date   // -12°  
  astronomical_twilight_end: Date // -18°
  // Mirror for sunrise
}
```

## 🔄 Pipeline de Actualización

### Datos Estáticos (Catálogos)
1. **Manual**: Descargar nuevas versiones
2. **Processing**: Convertir formato
3. **Validation**: Verificar integridad
4. **Deploy**: Actualizar archivos estáticos

### Datos Dinámicos (Eventos)
1. **Scheduled**: Cron jobs diarios/semanales
2. **Fetching**: APIs y web scraping
3. **Caching**: 24-72h TTL
4. **Fallback**: Datos locales si falla

### Monitoring
```typescript
// Health check para fuentes externas
app.get('/api/health/sources', async (req, res) => {
  const sources = [
    { name: 'IMO', status: await checkIMO() },
    { name: 'NASA', status: await checkNASA() },
    { name: 'JPL', status: await checkJPL() }
  ]
  res.json({ sources, last_check: new Date() })
})
```

## 📋 Licencias y Términos

### Catálogos Astronómicos
- **Hipparcos/Gaia**: ESA - Uso libre científico
- **NASA datos**: Dominio público
- **IAU**: Uso libre no comercial

### Arte y Figuras
- **Dominio público**: Obras históricas >70 años
- **Creative Commons**: Citar fuente original
- **Comercial**: Requiere licencia específica

### APIs Externas
- **Rate limiting**: Respetar límites
- **Terms of service**: Revisar periódicamente  
- **Attribution**: Citar fuentes en UI

## 🚀 Expansión Futura

### Catálogo Profundo
- **Messier objects**: 110 objetos nebulares
- **NGC/IC**: Miles de galaxias y nebulosas
- **Double stars**: Sistemas binarios visuales

### Eventos Especializados
- **ISS passes**: Trayectorias Estación Espacial
- **Satellite flares**: Iridium flares, etc.
- **Occultations**: Luna ocultando estrellas

### Datos Temporales
- **Historical events**: Supernovas, cometas históricos  
- **Future predictions**: Eventos décadas adelante
- **Variable stars**: Curvas de luz

---

**Los datos astronómicos son la base de una experiencia estelar auténtica 🌟📊**