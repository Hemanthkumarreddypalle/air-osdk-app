import type {
  AirportFormValues,
  AirportSummary,
  ConnectedAirport,
  ConnectedRoute,
  DashboardSnapshot,
  ExampleAirport,
  ExampleRoute,
  RouteFormValues,
} from '../types/app'

function formatGeoPoint(latitude: number, longitude: number) {
  return `${latitude}, ${longitude}`
}

function parseGeoPoint(value: string, fallbackLatitude: string, fallbackLongitude: string) {
  const [geoLatitude, geoLongitude] = value
    .split(',')
    .map((part) => Number(part.trim()))

  return {
    latitude: Number.isFinite(geoLatitude) ? geoLatitude : Number(fallbackLatitude),
    longitude: Number.isFinite(geoLongitude)
      ? geoLongitude
      : Number(fallbackLongitude),
  }
}

function matchesAirport(routeAirportCode: string, routeAirportId: string, airport: ExampleAirport) {
  return routeAirportCode === airport.airport || routeAirportId === airport.airportId
}

function getRouteDelaySeverity(combinedAverageDelay: number): 'low' | 'moderate' | 'high' {
  if (combinedAverageDelay >= 18) {
    return 'high'
  }

  if (combinedAverageDelay >= 9) {
    return 'moderate'
  }

  return 'low'
}

function getRouteDelayDriver(route: ExampleRoute, combinedAverageDelay: number) {
  if (route.actualElapsedTimeStandardDeviation >= 20) {
    return 'Schedule volatility is the strongest delay signal on this corridor.'
  }

  if (route.distanceGroup >= 6 && combinedAverageDelay >= 10) {
    return 'Long-haul handoffs are likely amplifying delay propagation.'
  }

  if (route.dailyCountOfFlights >= 12) {
    return 'High daily frequency suggests congestion pressure across repeated turns.'
  }

  if (route.averageDepDelay > route.averageArrDelay + 2) {
    return 'Departure-side operations are the main contributor to delay.'
  }

  if (route.averageArrDelay > route.averageDepDelay + 2) {
    return 'Arrival-side sequencing appears to be the main contributor to delay.'
  }

  return 'Delay is present, but it is spread evenly across the route lifecycle.'
}

function getRouteOperationalStory(route: ExampleRoute, combinedAverageDelay: number) {
  if (combinedAverageDelay >= 18) {
    return 'This route behaves like a stressed corridor and should be watched closely during peak banks.'
  }

  if (route.flightsCount >= 1000) {
    return 'This is a core network route carrying sustained demand and shaping overall traffic flow.'
  }

  if (route.completeFlightHistory) {
    return 'This route has strong historical coverage, making its trend signals more dependable.'
  }

  return 'This route is active, but the history signal is thinner than the network core.'
}

function getAirportTrafficIntensity(dailyCountOfFlights: number): 'light' | 'steady' | 'heavy' {
  if (dailyCountOfFlights >= 30) {
    return 'heavy'
  }

  if (dailyCountOfFlights >= 10) {
    return 'steady'
  }

  return 'light'
}

function getAirportDelayDriver(airport: ExampleAirport, linkedRoutes: number) {
  const averageDelay = (airport.averageArrDelay + airport.averageDepDelay) / 2

  if (airport.dailyCountOfFlights >= 30 && averageDelay >= 8) {
    return 'High movement volume is the clearest source of operating pressure here.'
  }

  if (linkedRoutes >= 40) {
    return 'Wide route connectivity increases the chance of propagated network delays.'
  }

  if (airport.averageArrDelay > airport.averageDepDelay + 2) {
    return 'Arrival sequencing is the dominant delay pressure at this airport.'
  }

  if (airport.averageDepDelay > airport.averageArrDelay + 2) {
    return 'Departure throughput is the dominant delay pressure at this airport.'
  }

  return 'Delay levels are balanced, suggesting routine operational variation rather than a single bottleneck.'
}

function getAirportOperationalStory(
  airport: ExampleAirport,
  linkedRoutes: number,
  trafficIntensity: 'light' | 'steady' | 'heavy',
) {
  if (trafficIntensity === 'heavy') {
    return 'This airport operates like a network anchor and influences performance across many downstream routes.'
  }

  if (airport.completeFlightHistory) {
    return `This airport has complete historical coverage and ${linkedRoutes} linked route movements supporting stronger analysis.`
  }

  return 'This airport is useful for directional analysis, but its historical signal is not complete.'
}

export function airportToFormValues(airport: ExampleAirport): AirportFormValues {
  return {
    airportId: airport.airportId,
    airport: airport.airport,
    displayAirportName: airport.displayAirportName,
    displayAirportCityNameFull: airport.displayAirportCityNameFull,
    displayCityMarketNameFull: airport.displayCityMarketNameFull,
    airportStartDate: airport.airportStartDate,
    airportStateCode: airport.airportStateCode,
    airportStateName: airport.airportStateName,
    geopoint: formatGeoPoint(airport.geopoint.latitude, airport.geopoint.longitude),
    latitude: String(airport.latitude),
    longitude: String(airport.longitude),
    arrivingFlightCount: String(airport.arrivingFlightCount),
    departingFlightCount: String(airport.departingFlightCount),
    averageArrDelay: String(airport.averageArrDelay),
    averageDepDelay: String(airport.averageDepDelay),
    dailyAvgArrDelay: String(airport.dailyAvgArrDelay),
    dailyAvgDepDelay: String(airport.dailyAvgDepDelay),
    dailyCountOfFlights: String(airport.dailyCountOfFlights),
    completeFlightHistory: airport.completeFlightHistory,
  }
}

export function routeToFormValues(route: ExampleRoute): RouteFormValues {
  return {
    routeId: route.routeId,
    routeTitle: route.routeTitle,
    originAirport: route.originAirport,
    originAirportId: route.originAirportId,
    originDisplayAirportName: route.originDisplayAirportName,
    originDisplayAirportCityNameFull: route.originDisplayAirportCityNameFull,
    originGeopoint: formatGeoPoint(
      route.originGeopoint.latitude,
      route.originGeopoint.longitude,
    ),
    originLatitude: String(route.originLatitude),
    originLongitude: String(route.originLongitude),
    destinationAirport: route.destinationAirport,
    destAirportId: route.destAirportId,
    destinationDisplayAirportName: route.destinationDisplayAirportName,
    destinationDisplayAirportCityNameFull:
      route.destinationDisplayAirportCityNameFull,
    destinationGeopoint: formatGeoPoint(
      route.destinationGeopoint.latitude,
      route.destinationGeopoint.longitude,
    ),
    destinationLatitude: String(route.destinationLatitude),
    destinationLongitude: String(route.destinationLongitude),
    distance: String(route.distance),
    distanceGroup: String(route.distanceGroup),
    flightsCount: String(route.flightsCount),
    averageDepDelay: String(route.averageDepDelay),
    averageArrDelay: String(route.averageArrDelay),
    dailyAvgDepDelay: String(route.dailyAvgDepDelay),
    dailyAvgArrDelay: String(route.dailyAvgArrDelay),
    averageActualElapsedTime: String(route.averageActualElapsedTime),
    actualElapsedTimeStandardDeviation: String(
      route.actualElapsedTimeStandardDeviation,
    ),
    dailyCountOfFlights: String(route.dailyCountOfFlights),
    completeFlightHistory: route.completeFlightHistory,
  }
}

export function airportFromFormValues(form: AirportFormValues): ExampleAirport {
  const geopoint = parseGeoPoint(form.geopoint, form.latitude, form.longitude)

  return {
    airportId: form.airportId.trim(),
    airport: form.airport.trim().toUpperCase(),
    displayAirportName: form.displayAirportName.trim(),
    displayAirportCityNameFull: form.displayAirportCityNameFull.trim(),
    displayCityMarketNameFull: form.displayCityMarketNameFull.trim(),
    airportStartDate: form.airportStartDate.trim(),
    airportStateCode: form.airportStateCode.trim().toUpperCase(),
    airportStateName: form.airportStateName.trim(),
    geopoint,
    latitude: Number(form.latitude),
    longitude: Number(form.longitude),
    arrivingFlightCount: Number(form.arrivingFlightCount),
    departingFlightCount: Number(form.departingFlightCount),
    averageArrDelay: Number(form.averageArrDelay),
    averageDepDelay: Number(form.averageDepDelay),
    dailyAvgArrDelay: Number(form.dailyAvgArrDelay),
    dailyAvgDepDelay: Number(form.dailyAvgDepDelay),
    dailyCountOfFlights: Number(form.dailyCountOfFlights),
    completeFlightHistory: form.completeFlightHistory,
  }
}

export function routeFromFormValues(form: RouteFormValues): ExampleRoute {
  const originGeopoint = parseGeoPoint(
    form.originGeopoint,
    form.originLatitude,
    form.originLongitude,
  )
  const destinationGeopoint = parseGeoPoint(
    form.destinationGeopoint,
    form.destinationLatitude,
    form.destinationLongitude,
  )

  return {
    routeId: form.routeId.trim(),
    routeTitle: form.routeTitle.trim(),
    originAirport: form.originAirport.trim().toUpperCase(),
    originAirportId: form.originAirportId.trim(),
    originDisplayAirportName: form.originDisplayAirportName.trim(),
    originDisplayAirportCityNameFull:
      form.originDisplayAirportCityNameFull.trim(),
    originGeopoint,
    originLatitude: Number(form.originLatitude),
    originLongitude: Number(form.originLongitude),
    destinationAirport: form.destinationAirport.trim().toUpperCase(),
    destAirportId: form.destAirportId.trim(),
    destinationDisplayAirportName: form.destinationDisplayAirportName.trim(),
    destinationDisplayAirportCityNameFull:
      form.destinationDisplayAirportCityNameFull.trim(),
    destinationGeopoint,
    destinationLatitude: Number(form.destinationLatitude),
    destinationLongitude: Number(form.destinationLongitude),
    distance: Number(form.distance),
    distanceGroup: Number(form.distanceGroup),
    flightsCount: Number(form.flightsCount),
    averageDepDelay: Number(form.averageDepDelay),
    averageArrDelay: Number(form.averageArrDelay),
    dailyAvgDepDelay: Number(form.dailyAvgDepDelay),
    dailyAvgArrDelay: Number(form.dailyAvgArrDelay),
    averageActualElapsedTime: Number(form.averageActualElapsedTime),
    actualElapsedTimeStandardDeviation: Number(
      form.actualElapsedTimeStandardDeviation,
    ),
    dailyCountOfFlights: Number(form.dailyCountOfFlights),
    completeFlightHistory: form.completeFlightHistory,
  }
}

export function connectRoutesToAirports(
  airports: ExampleAirport[],
  routes: ExampleRoute[],
): ConnectedRoute[] {
  return routes.map((route) => {
    const departureAirportRecord =
      airports.find((airport) =>
        matchesAirport(route.originAirport, route.originAirportId, airport),
      ) ?? null
    const destinationAirportRecord =
      airports.find((airport) =>
        matchesAirport(route.destinationAirport, route.destAirportId, airport),
      ) ?? null
    const combinedAverageDelay = Number(
      ((route.averageArrDelay + route.averageDepDelay) / 2).toFixed(1),
    )
    const delaySeverity = getRouteDelaySeverity(combinedAverageDelay)
    const routeScore = Math.max(
      0,
      Number((100 - combinedAverageDelay * 3 - route.actualElapsedTimeStandardDeviation).toFixed(1)),
    )

    return {
      ...route,
      departureAirportRecord,
      destinationAirportRecord,
      combinedAverageDelay,
      routeScore,
      delayDriver: getRouteDelayDriver(route, combinedAverageDelay),
      operationalStory: getRouteOperationalStory(route, combinedAverageDelay),
      delaySeverity,
    }
  })
}

export function connectAirportsToRoutes(
  airports: ExampleAirport[],
  connectedRoutes: ConnectedRoute[],
): ConnectedAirport[] {
  return airports.map((airport) => {
    const arrivingRoutes = connectedRoutes.filter((route) =>
      matchesAirport(route.destinationAirport, route.destAirportId, airport),
    )
    const departingRoutes = connectedRoutes.filter((route) =>
      matchesAirport(route.originAirport, route.originAirportId, airport),
    )

    return {
      ...airport,
      arrivingRoutes,
      departingRoutes,
      totalLinkedRoutes: arrivingRoutes.length + departingRoutes.length,
      routeCoverage: Number(
        (
          ((arrivingRoutes.length + departingRoutes.length) /
            Math.max(connectedRoutes.length, 1)) *
          100
        ).toFixed(1),
      ),
      trafficIntensity: getAirportTrafficIntensity(airport.dailyCountOfFlights),
      delayDriver: getAirportDelayDriver(
        airport,
        arrivingRoutes.length + departingRoutes.length,
      ),
      operationalStory: getAirportOperationalStory(
        airport,
        arrivingRoutes.length + departingRoutes.length,
        getAirportTrafficIntensity(airport.dailyCountOfFlights),
      ),
    }
  })
}

export function calculateAirportSummaries(
  airports: ExampleAirport[],
  routes: ExampleRoute[],
): AirportSummary[] {
  return airports.map((airport) => {
    const relatedRoutes = routes.filter(
      (route) =>
        matchesAirport(route.originAirport, route.originAirportId, airport) ||
        matchesAirport(route.destinationAirport, route.destAirportId, airport),
    )

    const avgRouteDelay =
      relatedRoutes.reduce(
        (total, route) => total + route.averageArrDelay + route.averageDepDelay,
        0,
      ) / Math.max(relatedRoutes.length * 2, 1)

    return {
      airport,
      routeCount: relatedRoutes.length,
      avgRouteDelay: avgRouteDelay.toFixed(1),
    }
  })
}

export function buildDashboardSnapshot(
  connectedAirports: ConnectedAirport[],
  connectedRoutes: ConnectedRoute[],
): DashboardSnapshot {
  const busiestAirport =
    [...connectedAirports].sort(
      (left, right) => right.dailyCountOfFlights - left.dailyCountOfFlights,
    )[0] ?? null
  const busiestRoute =
    [...connectedRoutes].sort(
      (left, right) => right.flightsCount - left.flightsCount,
    )[0] ?? null
  const mostDelayedRoute =
    [...connectedRoutes].sort(
      (left, right) => right.combinedAverageDelay - left.combinedAverageDelay,
    )[0] ?? null

  return {
    busiestAirport,
    busiestRoute,
    mostDelayedRoute,
    completeHistoryAirportCount: connectedAirports.filter(
      (airport) => airport.completeFlightHistory,
    ).length,
    completeHistoryRouteCount: connectedRoutes.filter(
      (route) => route.completeFlightHistory,
    ).length,
  }
}
