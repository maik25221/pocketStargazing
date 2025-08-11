import express from 'express'
import cors from 'cors'
import eventsRouter from './routes/events.js'
import catalogRouter from './routes/catalog.js'
import ephemerisRouter from './routes/ephemeris.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/events', eventsRouter)
app.use('/api/catalog', catalogRouter)
app.use('/api/ephemeris', ephemerisRouter)

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`🌟 Pocket Stargazing API server running on port ${PORT}`)
})