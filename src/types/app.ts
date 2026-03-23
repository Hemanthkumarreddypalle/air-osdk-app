export type PageId =
  | 'home'
  | 'airports'
  | 'routes'
  | 'connections'
  | 'support'

export type NavItem = {
  id: PageId
  title: string
  description: string
}

export type PageDetail = {
  eyebrow: string
  title: string
  summary: string
}

export type Account = {
  id: string
  name: string
  email: string
  phone: string
  password: string
}

export type SearchEntry = {
  id: string
  title: string
  details: string
  timestamp: string
}

export type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
}

export type BookingForm = {
  location: string
  from: string
  to: string
  date: string
}

export type GeoPoint = {
  latitude: number
  longitude: number
}

export type AirportFormValues = {
  airportId: string
  airport: string
  displayAirportName: string
  displayAirportCityNameFull: string
  displayCityMarketNameFull: string
  airportStartDate: string
  airportStateCode: string
  airportStateName: string
  geopoint: string
  latitude: string
  longitude: string
  arrivingFlightCount: string
  departingFlightCount: string
  averageArrDelay: string
  averageDepDelay: string
  dailyAvgArrDelay: string
  dailyAvgDepDelay: string
  dailyCountOfFlights: string
  completeFlightHistory: boolean
}

export type RouteFormValues = {
  routeId: string
  routeTitle: string
  originAirport: string
  originAirportId: string
  originDisplayAirportName: string
  originDisplayAirportCityNameFull: string
  originGeopoint: string
  originLatitude: string
  originLongitude: string
  destinationAirport: string
  destAirportId: string
  destinationDisplayAirportName: string
  destinationDisplayAirportCityNameFull: string
  destinationGeopoint: string
  destinationLatitude: string
  destinationLongitude: string
  distance: string
  distanceGroup: string
  flightsCount: string
  averageDepDelay: string
  averageArrDelay: string
  dailyAvgDepDelay: string
  dailyAvgArrDelay: string
  averageActualElapsedTime: string
  actualElapsedTimeStandardDeviation: string
  dailyCountOfFlights: string
  completeFlightHistory: boolean
}

export type ExampleRoute = {
  routeId: string
  routeTitle: string
  originAirport: string
  originAirportId: string
  originDisplayAirportName: string
  originDisplayAirportCityNameFull: string
  originGeopoint: GeoPoint
  originLatitude: number
  originLongitude: number
  destinationAirport: string
  destAirportId: string
  destinationDisplayAirportName: string
  destinationDisplayAirportCityNameFull: string
  destinationGeopoint: GeoPoint
  destinationLatitude: number
  destinationLongitude: number
  distance: number
  distanceGroup: number
  flightsCount: number
  averageDepDelay: number
  averageArrDelay: number
  dailyAvgDepDelay: number
  dailyAvgArrDelay: number
  averageActualElapsedTime: number
  actualElapsedTimeStandardDeviation: number
  dailyCountOfFlights: number
  completeFlightHistory: boolean
}

export type ExampleAirport = {
  airportId: string
  airport: string
  displayAirportName: string
  displayAirportCityNameFull: string
  displayCityMarketNameFull: string
  airportStartDate: string
  airportStateCode: string
  airportStateName: string
  geopoint: GeoPoint
  latitude: number
  longitude: number
  arrivingFlightCount: number
  departingFlightCount: number
  averageArrDelay: number
  averageDepDelay: number
  dailyAvgArrDelay: number
  dailyAvgDepDelay: number
  dailyCountOfFlights: number
  completeFlightHistory: boolean
}

export type SupportContact = {
  label: string
  value: string
}

export type InfoCard = {
  title: string
  text: string
}

export type AirportSummary = {
  airport: ExampleAirport
  routeCount: number
  avgRouteDelay: string
}

export type ConnectedRoute = ExampleRoute & {
  departureAirportRecord: ExampleAirport | null
  destinationAirportRecord: ExampleAirport | null
  combinedAverageDelay: number
  routeScore: number
  delayDriver: string
  operationalStory: string
  delaySeverity: 'low' | 'moderate' | 'high'
}

export type ConnectedAirport = ExampleAirport & {
  arrivingRoutes: ConnectedRoute[]
  departingRoutes: ConnectedRoute[]
  totalLinkedRoutes: number
  routeCoverage: number
  trafficIntensity: 'light' | 'steady' | 'heavy'
  delayDriver: string
  operationalStory: string
}

export type DashboardSnapshot = {
  busiestAirport: ConnectedAirport | null
  busiestRoute: ConnectedRoute | null
  mostDelayedRoute: ConnectedRoute | null
  completeHistoryAirportCount: number
  completeHistoryRouteCount: number
}
