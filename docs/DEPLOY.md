# 🚀 Guía de Despliegue - Pocket Stargazing

Esta guía cubre las opciones de despliegue para frontend y backend por separado.

## 🎯 Opciones de Hosting

### Frontend (Estático)
- **GitHub Pages** (Recomendado para demo)
- **Vercel** (Recomendado para producción)
- **Netlify**
- **Cloudflare Pages**

### Backend (API)
- **Cloudflare Workers** (Recomendado para escala)
- **Render** (Recomendado para simplicidad)
- **Vercel Functions**
- **Railway**
- **Heroku**

## 📦 Preparación Pre-Despliegue

### 1. Build del Proyecto

```bash
# Instalar dependencias
npm run install:all

# Build completo
npm run build

# Verificar builds
ls app/frontend/dist/
ls app/backend/dist/
```

### 2. Variables de Entorno

#### Frontend (.env.production)
```env
VITE_API_URL=https://tu-backend-api.com
VITE_APP_VERSION=1.0.0
```

#### Backend (.env)
```env
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://tu-frontend.com
CACHE_TTL_EVENTS=86400
CACHE_TTL_CATALOG=604800
```

## 🌐 Despliegue del Frontend

### GitHub Pages

1. **Configurar GitHub Pages**
```bash
# Instalar gh-pages
npm install --save-dev gh-pages

# Agregar script en package.json
"deploy:gh-pages": "gh-pages -d app/frontend/dist"
```

2. **Deploy**
```bash
cd app/frontend
npm run build
npm run deploy:gh-pages
```

3. **Configurar dominio personalizado** (opcional)
- Ir a Settings → Pages
- Configurar Custom Domain
- Agregar archivo `CNAME` a `/public`

### Vercel

1. **Instalar CLI**
```bash
npm i -g vercel
```

2. **Configurar proyecto**
```json
// vercel.json (en app/frontend/)
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "env": {
    "VITE_API_URL": "@api-url"
  }
}
```

3. **Deploy**
```bash
cd app/frontend
vercel --prod
```

### Netlify

1. **Deploy manual**
```bash
cd app/frontend
npm run build
# Arrastrar carpeta dist/ a netlify.com
```

2. **Deploy automático (Git)**
- Conectar repositorio GitHub
- Build command: `cd app/frontend && npm run build`  
- Publish directory: `app/frontend/dist`
- Environment variables: `VITE_API_URL`

## ⚙️ Despliegue del Backend

### Render

1. **Crear nuevo Web Service en render.com**

2. **Configuración**
- **Build Command**: `cd app/backend && npm install && npm run build`
- **Start Command**: `cd app/backend && npm start`
- **Environment**: `NODE_ENV=production`

3. **Variables de entorno**
```
PORT=10000
NODE_ENV=production
CORS_ORIGIN=https://tu-frontend.com
```

### Cloudflare Workers

1. **Instalar Wrangler**
```bash
npm install -g wrangler
wrangler login
```

2. **Configurar wrangler.toml**
```toml
# app/backend/wrangler.toml
name = "pocket-stargazing-api"
main = "src/worker.js"
compatibility_date = "2024-08-11"

[env.production]
name = "pocket-stargazing-api-prod"

[[env.production.kv_namespaces]]
binding = "CACHE"
id = "tu-kv-namespace-id"
```

3. **Adaptar para Workers**
```typescript
// app/backend/src/worker.ts
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import eventsRouter from './routes/events'

const app = new Hono()

app.use('*', cors())
app.route('/api/events', eventsRouter)

export default app
```

4. **Deploy**
```bash
cd app/backend
wrangler publish --env production
```

### Vercel Functions

1. **Configurar API routes**
```typescript
// app/backend/api/events.ts
import type { VercelRequest, VercelResponse } from '@vercel/node'
import eventsHandler from '../src/routes/events'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Adaptar Express route para Vercel
}
```

2. **Deploy**
```bash
cd app/backend
vercel --prod
```

## 🔄 CI/CD Automatizado

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy Pocket Stargazing

on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install and build
        run: |
          cd app/frontend
          npm install
          npm run build
          
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: app/frontend/dist

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Render
        uses: johnbeynon/render-deploy-action@v0.0.8
        with:
          service-id: ${{ secrets.RENDER_SERVICE_ID }}
          api-key: ${{ secrets.RENDER_API_KEY }}
```

## 🌍 Configuración de Dominio

### Dominio Personalizado

1. **Comprar dominio** (ej: `pocket-stargazing.com`)

2. **Configurar DNS**
```
# Frontend (www)
CNAME www tu-vercel-app.vercel.app

# Backend (api)  
CNAME api tu-render-app.onrender.com

# Root redirect
A @ 192.0.2.1  # IP redirect service
```

3. **SSL/TLS** (automático en la mayoría de plataformas)

### Subdomains Setup
- **Frontend**: `https://pocket-stargazing.com`
- **Backend**: `https://api.pocket-stargazing.com`

## 🔐 Seguridad y Configuración

### CORS
```typescript
// Backend CORS config
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}))
```

### Rate Limiting
```typescript
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
})

app.use('/api/', limiter)
```

### Headers de Seguridad
```typescript
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  next()
})
```

## 📊 Monitoreo Post-Despliegue

### Health Checks
```typescript
// app/backend/src/routes/health.ts
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
    uptime: process.uptime()
  })
})
```

### Logs y Métricas
- **Render**: Dashboard integrado
- **Vercel**: Analytics automático  
- **Cloudflare**: Analytics y logs
- **Sentry**: Error tracking (recomendado)

## 🚨 Troubleshooting

### Errores Comunes

#### CORS Issues
```typescript
// Verificar origins permitidos
const allowedOrigins = [
  'https://pocket-stargazing.com',
  'https://www.pocket-stargazing.com'
]
```

#### Build Failures
```bash
# Limpiar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

#### API Timeouts
```typescript
// Incrementar timeouts en production
const server = app.listen(PORT, () => {
  server.timeout = 30000 // 30 segundos
})
```

### Rollback Plan
```bash
# Git rollback
git revert HEAD~1
git push origin main

# Manual rollback en plataforma
# Render: Deploy anterior desde dashboard
# Vercel: Revert deployment
```

## ✅ Checklist de Despliegue

### Pre-Deploy
- [ ] Tests pasando
- [ ] Build sin errores  
- [ ] Variables de entorno configuradas
- [ ] CORS configurado correctamente
- [ ] URLs de API actualizadas

### Post-Deploy
- [ ] Frontend carga correctamente
- [ ] API responde en `/health`
- [ ] Funcionalidad principal funciona
- [ ] Analytics configurados
- [ ] Monitoreo activo
- [ ] Backups configurados

---

**¡Despliega tu aplicación de astronomía y compártela con el mundo! 🌟🚀**