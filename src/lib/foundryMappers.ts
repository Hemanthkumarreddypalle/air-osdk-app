import type { ExampleAirport, ExampleRoute, GeoPoint } from '../types/app'

type FoundryRecord = Record<string, unknown>

function toStringValue(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function toNumberValue(value: unknown, fallback = 0) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback
  }

  if (typeof value === 'string') {
    const parsedValue = Number(value)
    return Number.isFinite(parsedValue) ? parsedValue : fallback
  }

  return fallback
}

function toBooleanValue(value: unknown, fallback = false) {
  return typeof value === 'boolean' ? value : fallback
}

function toPlainRecord(value: unknown) {
  return value && typeof value === 'object' ? (value as FoundryRecord) : null
}

function toDateValue(value: unknown) {
  if (typeof value === 'string') {
    return value.slice(0, 10)
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }

  return ''
}

function toGeoPoint(value: unknown, latitudeValue: unknown, longitudeValue: unknown): GeoPoint {
  if (value && typeof value === 'object') {
    const point = value as FoundryRecord
    const latitude = point.latitude ?? point.lat
    const longitude = point.longitude ?? point.lon

    if (typeof latitude === 'number' && typeof longitude === 'number') {
      return { latitude, longitude }
    }

    if (Array.isArray(point.coordinates) && point.coordinates.length >= 2) {
      const [longitudeCoordinate, latitudeCoordinate] = point.coordinates

      return {
        latitude: toNumberValue(latitudeCoordinate),
        longitude: toNumberValue(longitudeCoordinate),
      }
    }
  }

  return {
    latitude: toNumberValue(latitudeValue),
    longitude: toNumberValue(longitudeValue),
  }
}

function toTimeSeriesNumber(value: unknown, fallback = 0) {
  if (
    typeof value === 'number' ||
    typeof value === 'string'
  ) {
    return toNumberValue(value, fallback)
  }

  const record = toPlainRecord(value)

  if (!record) {
    return fallback
  }

  if ('value' in record) {
    return toNumberValue(record.value, fallback)
  }

  if ('latestValue' in record) {
    return toNumberValue(record.latestValue, fallback)
  }

  if ('lastPoint' in record) {
    const point = toPlainRecord(record.lastPoint)
    return toNumberValue(point?.value, fallback)
  }

  if ('latestPoint' in record) {
    const point = toPlainRecord(record.latestPoint)
    return toNumberValue(point?.value, fallback)
  }

  return fallback
}

export function mapFoundryAirport(airport: FoundryRecord): ExampleAirport {
  const arrivingFlightCount = toNumberValue(airport.arrivingFlightCount)
  const departingFlightCount = toNumberValue(airport.departingFlightCount)
  const averageArrDelay = toNumberValue(airport.averageArrDelay)
  const averageDepDelay = toNumberValue(airport.averageDepDelay)
  const dailyCountFallback = Math.max(arrivingFlightCount, departingFlightCount)

  return {
    airportId: toStringValue(airport.airportId),
    airport: toStringValue(airport.airport),
    displayAirportName: toStringValue(airport.displayAirportName),
    displayAirportCityNameFull: toStringValue(airport.displayAirportCityNameFull),
    displayCityMarketNameFull: toStringValue(airport.displayCityMarketNameFull),
    airportStartDate: toDateValue(airport.airportStartDate),
    airportStateCode: toStringValue(airport.airportStateCode),
    airportStateName: toStringValue(airport.airportStateName),
    geopoint: toGeoPoint(airport.geopoint, airport.latitude, airport.longitude),
    latitude: toNumberValue(airport.latitude),
    longitude: toNumberValue(airport.longitude),
    arrivingFlightCount,
    departingFlightCount,
    averageArrDelay,
    averageDepDelay,
    dailyAvgArrDelay: toTimeSeriesNumber(airport.dailyAvgArrDelay, averageArrDelay),
    dailyAvgDepDelay: toTimeSeriesNumber(airport.dailyAvgDepDelay, averageDepDelay),
    dailyCountOfFlights: toTimeSeriesNumber(airport.dailyCountOfFlights, dailyCountFallback),
    completeFlightHistory: toBooleanValue(airport.completeFlightHistory),
  }
}

export function mapFoundryRoute(route: FoundryRecord): ExampleRoute {
  const originGeopoint = toGeoPoint(
    route.originGeopoint,
    route.originLatitude,
    route.originLongitude,
  )
  const destinationGeopoint = toGeoPoint(
    route.destinationGeopoint,
    route.destinationLatitude,
    route.destinationLongitude,
  )
  const originAirport = toStringValue(route.originAirport)
  const destinationAirport = toStringValue(route.destinationAirport_1)
  const flightsCount = toNumberValue(route.flightsCount)
  const averageDepDelay = toNumberValue(route.averageDepDelay)
  const averageArrDelay = toNumberValue(route.averageArrDelay)

  return {
    routeId: toStringValue(route.routeId),
    routeTitle:
      toStringValue(route.routeTitle) || `${originAirport} to ${destinationAirport}`,
    originAirport,
    originAirportId: toStringValue(route.originAirportId),
    originDisplayAirportName: toStringValue(route.originDisplayAirportName),
    originDisplayAirportCityNameFull: toStringValue(
      route.originDisplayAirportCityNameFull,
    ),
    originGeopoint,
    originLatitude: toNumberValue(route.originLatitude, originGeopoint.latitude),
    originLongitude: toNumberValue(route.originLongitude, originGeopoint.longitude),
    destinationAirport,
    destAirportId: toStringValue(route.destAirportId),
    destinationDisplayAirportName: toStringValue(route.destinationDisplayAirportName),
    destinationDisplayAirportCityNameFull: toStringValue(
      route.destinationDisplayAirportCityNameFull,
    ),
    destinationGeopoint,
    destinationLatitude: toNumberValue(
      route.destinationLatitude,
      destinationGeopoint.latitude,
    ),
    destinationLongitude: toNumberValue(
      route.destinationLongitude,
      destinationGeopoint.longitude,
    ),
    distance: toNumberValue(route.distance),
    distanceGroup: toNumberValue(route.distanceGroup),
    flightsCount,
    averageDepDelay,
    averageArrDelay,
    dailyAvgDepDelay: toTimeSeriesNumber(route.dailyAvgDepDelay, averageDepDelay),
    dailyAvgArrDelay: toTimeSeriesNumber(route.dailyAvgArrDelay, averageArrDelay),
    averageActualElapsedTime: toNumberValue(route.averageActualElapsedTime),
    actualElapsedTimeStandardDeviation: toNumberValue(
      route.actualElapsedTimeStandardDeviation,
    ),
    dailyCountOfFlights: toTimeSeriesNumber(route.dailyCountOfFlights, flightsCount),
    completeFlightHistory: toBooleanValue(route.completeFlightHistory),
  }
}
