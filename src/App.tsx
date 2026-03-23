import { useEffect, useState, type FormEvent } from 'react'
import './App.css'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { loadFoundryDashboardData } from './lib/foundryData'
import {
  airportFormDefaults,
  initialAirports,
  initialRoutes,
  routeFormDefaults,
} from './data/aviationData'
import { HomePage } from './pages/HomePage'
import { AirportsPage } from './pages/AirportsPage'
import { RoutesPage } from './pages/RoutesPage'
import type {
  AirportFormValues,
  ExampleAirport,
  ExampleRoute,
  PageId,
  RouteFormValues,
} from './types/app'
import {
  airportFromFormValues,
  airportToFormValues,
  buildDashboardSnapshot,
  connectAirportsToRoutes,
  connectRoutesToAirports,
  routeFromFormValues,
  routeToFormValues,
} from './utils/aviationTransforms'
import { readStorage } from './utils/helpers'

const AIRPORT_STORAGE_KEY = 'skyport-airports'
const ROUTE_STORAGE_KEY = 'skyport-routes'

type FoundryStatus = {
  message: string
  state: 'demo' | 'loading' | 'ready'
}

const defaultFoundryStatus: FoundryStatus = {
  message: 'Connecting to Foundry airports and routes...',
  state: 'loading',
}

function formatFoundryLoadError(error: unknown) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : 'Foundry authentication or data loading did not complete.'

  if (message === 'Failed to fetch') {
    return [
      'Using browser-stored sample data while Foundry is unavailable.',
      'The browser could not reach the Foundry API from http://localhost:8080.',
      'This usually means the OAuth app is missing the allowed web origin http://localhost:8080, the app is not fully enabled for your organization, or your browser/network is blocking the cross-origin request.',
    ].join(' ')
  }

  return `Using browser-stored sample data while Foundry is unavailable. ${message}`
}

function App() {
  const [airports, setAirports] = useState<ExampleAirport[]>(() =>
    readStorage<ExampleAirport[]>(AIRPORT_STORAGE_KEY, initialAirports),
  )
  const [routes, setRoutes] = useState<ExampleRoute[]>(() =>
    readStorage<ExampleRoute[]>(ROUTE_STORAGE_KEY, initialRoutes),
  )
  const [currentPage, setCurrentPage] = useState<PageId>('home')
  const [selectedAirportId, setSelectedAirportId] = useState<string | null>(null)
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null)
  const [airportForm, setAirportForm] =
    useState<AirportFormValues>(airportFormDefaults)
  const [routeForm, setRouteForm] =
    useState<RouteFormValues>(routeFormDefaults)
  const [editAirportId, setEditAirportId] = useState<string | null>(null)
  const [editRouteId, setEditRouteId] = useState<string | null>(null)
  const [foundryStatus, setFoundryStatus] = useState(defaultFoundryStatus)

  const connectedRoutes = connectRoutesToAirports(airports, routes)
  const connectedAirports = connectAirportsToRoutes(airports, connectedRoutes)
  const dashboardSnapshot = buildDashboardSnapshot(connectedAirports, connectedRoutes)
  const resolvedSelectedAirportId =
    selectedAirportId &&
    connectedAirports.some((airport) => airport.airportId === selectedAirportId)
      ? selectedAirportId
      : connectedAirports[0]?.airportId ?? null
  const resolvedSelectedRouteId =
    selectedRouteId &&
    connectedRoutes.some((route) => route.routeId === selectedRouteId)
      ? selectedRouteId
      : connectedRoutes[0]?.routeId ?? null
  const featuredAirport =
    connectedAirports.find((airport) => airport.airportId === resolvedSelectedAirportId) ??
    connectedAirports[0] ??
    null
  const featuredRoute =
    connectedRoutes.find((route) => route.routeId === resolvedSelectedRouteId) ??
    connectedRoutes[0] ??
    null

  useEffect(() => {
    let isMounted = true

    async function syncFoundryData() {
      setFoundryStatus(defaultFoundryStatus)

      try {
        const {
          airports: nextAirports,
          routes: nextRoutes,
          diagnostics,
        } = await loadFoundryDashboardData()

        if (!isMounted) {
          return
        }

        setAirports(nextAirports)
        setRoutes(nextRoutes)
        const airportCountLabel = diagnostics.airportTotalCount
          ? `${nextAirports.length}/${diagnostics.airportTotalCount}`
          : String(nextAirports.length)
        const routeCountLabel = diagnostics.routeTotalCount
          ? `${nextRoutes.length}/${diagnostics.routeTotalCount}`
          : String(nextRoutes.length)
        setFoundryStatus({
          message: `Loaded ${airportCountLabel} airports across ${diagnostics.airportPages} pages and ${routeCountLabel} routes across ${diagnostics.routePages} pages from Foundry.`,
          state: 'ready',
        })
      } catch (error) {
        if (!isMounted) {
          return
        }

        setFoundryStatus({
          message: formatFoundryLoadError(error),
          state: 'demo',
        })
      }
    }

    void syncFoundryData()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(AIRPORT_STORAGE_KEY, JSON.stringify(airports))
  }, [airports])

  useEffect(() => {
    window.localStorage.setItem(ROUTE_STORAGE_KEY, JSON.stringify(routes))
  }, [routes])

  function openPage(pageId: PageId) {
    setCurrentPage(pageId)
  }

  function openAirportPage(airportId: string) {
    setSelectedAirportId(airportId)
    setCurrentPage('airports')
  }

  function openRoutePage(routeId: string) {
    setSelectedRouteId(routeId)
    setCurrentPage('routes')
  }

  function handleAirportFormChange(
    field: keyof AirportFormValues,
    value: string | boolean,
  ) {
    setAirportForm((current) => ({ ...current, [field]: value }))
  }

  function handleRouteFormChange(
    field: keyof RouteFormValues,
    value: string | boolean,
  ) {
    setRouteForm((current) => ({ ...current, [field]: value }))
  }

  function resetAirportEditor() {
    setAirportForm(airportFormDefaults)
    setEditAirportId(null)
  }

  function resetRouteEditor() {
    setRouteForm(routeFormDefaults)
    setEditRouteId(null)
  }

  function handleAirportSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const airport = airportFromFormValues(airportForm)
    const hasRequiredFields =
      airport.airportId &&
      airport.airport &&
      airport.displayAirportName &&
      airport.displayAirportCityNameFull

    if (!hasRequiredFields) {
      return
    }

    if (editAirportId) {
      setAirports((current) =>
        current.map((entry) =>
          entry.airportId === editAirportId ? airport : entry,
        ),
      )
      setSelectedAirportId(airport.airportId)
    } else {
      setAirports((current) => [...current, airport])
      setSelectedAirportId(airport.airportId)
    }

    setCurrentPage('airports')
    resetAirportEditor()
  }

  function handleRouteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const route = routeFromFormValues(routeForm)
    const hasRequiredFields =
      route.routeId &&
      route.routeTitle &&
      route.originAirport &&
      route.destinationAirport

    if (!hasRequiredFields) {
      return
    }

    if (editRouteId) {
      setRoutes((current) =>
        current.map((entry) => (entry.routeId === editRouteId ? route : entry)),
      )
      setSelectedRouteId(route.routeId)
    } else {
      setRoutes((current) => [...current, route])
      setSelectedRouteId(route.routeId)
    }

    setCurrentPage('routes')
    resetRouteEditor()
  }

  function handleEditAirport(airport: ExampleAirport) {
    setAirportForm(airportToFormValues(airport))
    setEditAirportId(airport.airportId)
    setCurrentPage('airports')
  }

  function handleDeleteAirport(airportId: string) {
    setAirports((current) => current.filter((entry) => entry.airportId !== airportId))
    if (editAirportId === airportId) {
      resetAirportEditor()
    }
    if (selectedAirportId === airportId) {
      setSelectedAirportId(null)
    }
  }

  function handleEditRoute(route: ExampleRoute) {
    setRouteForm(routeToFormValues(route))
    setEditRouteId(route.routeId)
    setCurrentPage('routes')
  }

  function handleDeleteRoute(routeId: string) {
    setRoutes((current) => current.filter((entry) => entry.routeId !== routeId))
    if (editRouteId === routeId) {
      resetRouteEditor()
    }
    if (selectedRouteId === routeId) {
      setSelectedRouteId(null)
    }
  }

  function renderCurrentPage() {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            connectedAirports={connectedAirports}
            connectedRoutes={connectedRoutes}
            dashboardSnapshot={dashboardSnapshot}
            onOpenAirports={() => openPage('airports')}
            onOpenRoutes={() => openPage('routes')}
            onOpenAirport={openAirportPage}
            onOpenRoute={openRoutePage}
          />
        )
      case 'airports':
        return (
          <AirportsPage
            featuredAirport={featuredAirport}
            airports={connectedAirports}
            selectedAirportId={selectedAirportId}
            airportForm={airportForm}
            editAirportId={editAirportId}
            onSelectAirport={setSelectedAirportId}
            onClearAirportSelection={() => setSelectedAirportId(null)}
            onOpenRoute={openRoutePage}
            onAirportFormChange={handleAirportFormChange}
            onAirportSubmit={handleAirportSubmit}
            onEditAirport={handleEditAirport}
            onDeleteAirport={handleDeleteAirport}
            onCancelAirportEdit={resetAirportEditor}
          />
        )
      case 'routes':
        return (
          <RoutesPage
            routes={connectedRoutes}
            featuredRoute={featuredRoute}
            selectedRouteId={selectedRouteId}
            routeForm={routeForm}
            editRouteId={editRouteId}
            onSelectRoute={setSelectedRouteId}
            onClearRouteSelection={() => setSelectedRouteId(null)}
            onOpenAirport={openAirportPage}
            onRouteFormChange={handleRouteFormChange}
            onRouteSubmit={handleRouteSubmit}
            onEditRoute={handleEditRoute}
            onDeleteRoute={handleDeleteRoute}
            onCancelRouteEdit={resetRouteEditor}
          />
        )
      default:
        return (
          <HomePage
            connectedAirports={connectedAirports}
            connectedRoutes={connectedRoutes}
            dashboardSnapshot={dashboardSnapshot}
            onOpenAirports={() => openPage('airports')}
            onOpenRoutes={() => openPage('routes')}
            onOpenAirport={openAirportPage}
            onOpenRoute={openRoutePage}
          />
        )
    }
  }

  return (
    <DashboardLayout
      activeUserName={foundryStatus.state === 'ready' ? 'Live Foundry' : 'Offline Snapshot'}
      currentPage={currentPage}
      onOpenPage={openPage}
    >
      <section className={`foundry-status foundry-status--${foundryStatus.state}`}>
        <strong>Foundry Sync</strong>
        <span>{foundryStatus.message}</span>
      </section>
      {renderCurrentPage()}
    </DashboardLayout>
  )
}

export default App
