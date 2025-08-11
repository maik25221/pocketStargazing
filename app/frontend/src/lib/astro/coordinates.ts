export interface CelestialCoordinates {
  ra: number    // Right Ascension in hours (0-24)
  dec: number   // Declination in degrees (-90 to +90)
}

export interface HorizontalCoordinates {
  azimuth: number   // Azimuth in degrees (0-360, North = 0)
  altitude: number  // Altitude in degrees (-90 to +90)
}

export interface Location {
  latitude: number   // Latitude in degrees
  longitude: number  // Longitude in degrees
}

export function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

export function radiansToDegrees(radians: number): number {
  return radians * (180 / Math.PI)
}

export function normalizeAngle(angle: number): number {
  angle = angle % 360
  return angle < 0 ? angle + 360 : angle
}

export function getJulianDay(date: Date = new Date()): number {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()
  
  let a = Math.floor((14 - month) / 12)
  let y = year + 4800 - a
  let m = month + 12 * a - 3
  
  let jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045
  jd += (hour - 12) / 24 + minute / 1440 + second / 86400
  
  return jd
}

export function getLocalSiderealTime(longitude: number, date: Date = new Date()): number {
  const jd = getJulianDay(date)
  const t = (jd - 2451545.0) / 36525.0
  
  let gst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - t * t * t / 38710000.0
  
  gst = normalizeAngle(gst)
  
  const lst = normalizeAngle(gst + longitude)
  
  return lst / 15.0 // Convert to hours
}

export function equatorialToHorizontal(
  celestial: CelestialCoordinates,
  location: Location,
  date: Date = new Date()
): HorizontalCoordinates {
  const lst = getLocalSiderealTime(location.longitude, date)
  
  const ha = (lst - celestial.ra) * 15 // Hour angle in degrees
  
  const haRad = degreesToRadians(ha)
  const decRad = degreesToRadians(celestial.dec)
  const latRad = degreesToRadians(location.latitude)
  
  const altRad = Math.asin(
    Math.sin(decRad) * Math.sin(latRad) + 
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad)
  )
  
  const azRad = Math.atan2(
    -Math.sin(haRad),
    Math.tan(decRad) * Math.cos(latRad) - Math.sin(latRad) * Math.cos(haRad)
  )
  
  return {
    altitude: radiansToDegrees(altRad),
    azimuth: normalizeAngle(radiansToDegrees(azRad))
  }
}

export function getSolarPosition(location: Location, date: Date = new Date()): HorizontalCoordinates {
  const jd = getJulianDay(date)
  const n = jd - 2451545.0
  
  const L = normalizeAngle(280.460 + 0.9856474 * n)
  const g = degreesToRadians(357.528 + 0.9856003 * n)
  
  const lambda = degreesToRadians(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g))
  
  const obliquity = degreesToRadians(23.439 - 0.0000004 * n)
  
  const alpha = Math.atan2(Math.cos(obliquity) * Math.sin(lambda), Math.cos(lambda))
  const delta = Math.asin(Math.sin(obliquity) * Math.sin(lambda))
  
  const celestial: CelestialCoordinates = {
    ra: radiansToDegrees(alpha) / 15, // Convert to hours
    dec: radiansToDegrees(delta)
  }
  
  return equatorialToHorizontal(celestial, location, date)
}

export function isVisible(coordinates: HorizontalCoordinates): boolean {
  return coordinates.altitude > 0
}

export function getAirmass(altitude: number): number {
  if (altitude <= 0) return Infinity
  
  const altRad = degreesToRadians(altitude)
  return 1 / Math.sin(altRad)
}