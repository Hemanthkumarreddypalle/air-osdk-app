import { useDeferredValue, useMemo, useState, type FormEvent } from 'react'
import { RouteCrudSection } from '../components/crud/RouteCrudSection'
import type { ConnectedRoute, RouteFormValues } from '../types/app'

type RoutesPageProps = {
  routes: ConnectedRoute[]
  featuredRoute: ConnectedRoute | null
  selectedRouteId: string | null
  routeForm: RouteFormValues
  editRouteId: string | null
  onSelectRoute: (routeId: string) => void
  onClearRouteSelection: () => void
  onOpenAirport: (airportId: string) => void
  onRouteFormChange: (
    field: keyof RouteFormValues,
    value: string | boolean,
  ) => void
  onRouteSubmit: (event: FormEvent<HTMLFormElement>) => void
  onEditRoute: (route: ConnectedRoute) => void
  onDeleteRoute: (routeId: string) => void
  onCancelRouteEdit: () => void
}

const PAGE_SIZE = 10

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

export function RoutesPage({
  routes,
  featuredRoute,
  selectedRouteId,
  routeForm,
  editRouteId,
  onSelectRoute,
  onClearRouteSelection,
  onOpenAirport,
  onRouteFormChange,
  onRouteSubmit,
  onEditRoute,
  onDeleteRoute,
  onCancelRouteEdit,
}: RoutesPageProps) {
  const [query, setQuery] = useState('')
  const [historyFilter, setHistoryFilter] = useState('all')
  const [airportFilter, setAirportFilter] = useState('all')
  const [sortBy, setSortBy] = useState('traffic')
  const [page, setPage] = useState(1)
  const deferredQuery = useDeferredValue(query)

  const airportOptions = useMemo(
    () =>
      Array.from(
        new Set(
          routes.flatMap((route) => [route.originAirport, route.destinationAirport]).filter(Boolean),
        ),
      ).sort(),
    [routes],
  )

  const filteredRoutes = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase()

    return [...routes]
      .filter((route) => {
        const matchesQuery =
          !normalizedQuery ||
          [
            route.routeId,
            route.routeTitle,
            route.originAirport,
            route.destinationAirport,
            route.originAirportId,
            route.destAirportId,
          ]
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery)
        const matchesHistory =
          historyFilter === 'all' ||
          (historyFilter === 'complete' && route.completeFlightHistory) ||
          (historyFilter === 'partial' && !route.completeFlightHistory)
        const matchesAirport =
          airportFilter === 'all' ||
          route.originAirport === airportFilter ||
          route.destinationAirport === airportFilter

        return matchesQuery && matchesHistory && matchesAirport
      })
      .sort((left, right) => {
        if (sortBy === 'delay') {
          return right.combinedAverageDelay - left.combinedAverageDelay
        }

        if (sortBy === 'distance') {
          return right.distance - left.distance
        }

        if (sortBy === 'name') {
          return left.routeId.localeCompare(right.routeId)
        }

        return right.flightsCount - left.flightsCount
      })
  }, [airportFilter, deferredQuery, historyFilter, routes, sortBy])

  const totalPages = Math.max(Math.ceil(filteredRoutes.length / PAGE_SIZE), 1)
  const currentPage = Math.min(page, totalPages)
  const pageRoutes = filteredRoutes.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )
  const activeRoute =
    featuredRoute ??
    filteredRoutes.find((route) => route.routeId === selectedRouteId) ??
    pageRoutes[0] ??
    null

  const highDelayCount = filteredRoutes.filter((route) => route.delaySeverity === 'high').length
  const moderateDelayCount = filteredRoutes.filter((route) => route.delaySeverity === 'moderate').length
  const completeCount = filteredRoutes.filter((route) => route.completeFlightHistory).length
  const averageRouteDelay =
    filteredRoutes.reduce((total, route) => total + route.combinedAverageDelay, 0) /
    Math.max(filteredRoutes.length, 1)
  const shortHaulCount = filteredRoutes.filter((route) => route.distance < 800).length
  const longHaulCount = filteredRoutes.filter((route) => route.distance >= 1600).length
  const topRiskRoutes = [...filteredRoutes]
    .sort((left, right) => right.combinedAverageDelay - left.combinedAverageDelay)
    .slice(0, 5)
  const commonDelayDrivers = Array.from(
    filteredRoutes.reduce((drivers, route) => {
      drivers.set(route.delayDriver, (drivers.get(route.delayDriver) ?? 0) + 1)
      return drivers
    }, new Map<string, number>()),
  )
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
  const hasActiveFilters =
    query.trim().length > 0 ||
    airportFilter !== 'all' ||
    historyFilter !== 'all' ||
    sortBy !== 'traffic' ||
    selectedRouteId !== null

  function clearFilters() {
    setQuery('')
    setAirportFilter('all')
    setHistoryFilter('all')
    setSortBy('traffic')
    setPage(1)
    onClearRouteSelection()
  }

  return (
    <section className="page-section">
      <div className="utility-header">
        <div>
          <p className="eyebrow">Routes</p>
          <h2>Route Operations</h2>
          <p>Filter corridors, inspect delays, and move quickly between linked airports.</p>
        </div>
        <div className="utility-header__stats">
          <div className="utility-stat">
            <span>Filtered</span>
            <strong>{formatNumber(filteredRoutes.length)}</strong>
          </div>
          <div className="utility-stat">
            <span>High delay</span>
            <strong>{formatNumber(highDelayCount)}</strong>
          </div>
          <div className="utility-stat">
            <span>Avg delay</span>
            <strong>{averageRouteDelay.toFixed(1)} min</strong>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <label className="field-control field-control--wide">
          <span>Search routes</span>
          <input
            type="search"
            placeholder="Route ID, title, airport code"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
          />
        </label>

        <label className="field-control">
          <span>Airport</span>
          <select
            value={airportFilter}
            onChange={(event) => {
              setAirportFilter(event.target.value)
              setPage(1)
            }}
          >
            <option value="all">All airports</option>
            {airportOptions.map((airport) => (
              <option key={airport} value={airport}>
                {airport}
              </option>
            ))}
          </select>
        </label>

        <label className="field-control">
          <span>History</span>
          <select
            value={historyFilter}
            onChange={(event) => {
              setHistoryFilter(event.target.value)
              setPage(1)
            }}
          >
            <option value="all">All records</option>
            <option value="complete">Complete history only</option>
            <option value="partial">Partial history only</option>
          </select>
        </label>

        <label className="field-control">
          <span>Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value)
              setPage(1)
            }}
          >
            <option value="traffic">Flights count</option>
            <option value="delay">Combined delay</option>
            <option value="distance">Distance</option>
            <option value="name">Route ID</option>
          </select>
        </label>

        <div className="field-control field-control--action">
          <span>Reset view</span>
          <button
            className="secondary-button filter-reset"
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
          >
            Clear filters
          </button>
        </div>
      </div>

      <div className="story-cluster">
        <article className="data-panel story-cluster__hero">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Selected Route</p>
              <h3>{activeRoute?.routeId ?? '--'} · {activeRoute?.routeTitle ?? 'No route selected'}</h3>
            </div>
          </div>

          <div className="mini-metric-grid">
            <div className="mini-metric">
              <span>Combined delay</span>
              <strong>{activeRoute?.combinedAverageDelay.toFixed(1) ?? '0.0'} min</strong>
            </div>
            <div className="mini-metric">
              <span>Delay severity</span>
              <strong>{activeRoute?.delaySeverity ?? '--'}</strong>
            </div>
            <div className="mini-metric">
              <span>Distance</span>
              <strong>{formatNumber(activeRoute?.distance ?? 0)} km</strong>
            </div>
            <div className="mini-metric">
              <span>Elapsed time</span>
              <strong>{formatNumber(activeRoute?.averageActualElapsedTime ?? 0)} min</strong>
            </div>
          </div>

          <div className="detail-stack">
            <div className="detail-group">
              <span>Delay driver</span>
              <strong>{activeRoute?.delayDriver ?? '--'}</strong>
            </div>
            <div className="detail-group">
              <span>Corridor</span>
              <strong>
                {activeRoute
                  ? `${activeRoute.originAirport} to ${activeRoute.destinationAirport}`
                  : '--'}
                </strong>
              </div>
            </div>

          <div className="section-heading section-heading--nested">
            <div>
              <p className="eyebrow">Linked Airports</p>
              <h3>Airports in this corridor</h3>
            </div>
          </div>

          <div className="list-table">
            <button
              className="list-table__row"
              type="button"
              onClick={() =>
                activeRoute?.departureAirportRecord &&
                onOpenAirport(activeRoute.departureAirportRecord.airportId)
              }
            >
              <div>
                <strong>{activeRoute?.originAirport ?? '--'}</strong>
                <span>{activeRoute?.originDisplayAirportName ?? '--'}</span>
              </div>
              <div className="list-table__metrics">
                <span>{activeRoute?.originAirportId ?? '--'}</span>
                <span>
                  {activeRoute?.departureAirportRecord?.displayAirportCityNameFull ??
                    'Open airport profile'}
                </span>
              </div>
            </button>
            <button
              className="list-table__row"
              type="button"
              onClick={() =>
                activeRoute?.destinationAirportRecord &&
                onOpenAirport(activeRoute.destinationAirportRecord.airportId)
              }
            >
              <div>
                <strong>{activeRoute?.destinationAirport ?? '--'}</strong>
                <span>{activeRoute?.destinationDisplayAirportName ?? '--'}</span>
              </div>
              <div className="list-table__metrics">
                <span>{activeRoute?.destAirportId ?? '--'}</span>
                <span>
                  {activeRoute?.destinationAirportRecord?.displayAirportCityNameFull ??
                    'Open airport profile'}
                </span>
              </div>
            </button>
          </div>
        </article>
        <div className="story-cluster__aside">
          <article className="data-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Quick Signals</p>
                <h3>Current route slice</h3>
              </div>
            </div>

            <div className="detail-stack">
              <div className="detail-group">
                <span>Delay mix</span>
                <strong>
                  {formatNumber(highDelayCount)} high · {formatNumber(moderateDelayCount)} moderate
                </strong>
              </div>
              <div className="detail-group">
                <span>Distance mix</span>
                <strong>
                  {formatNumber(shortHaulCount)} short · {formatNumber(longHaulCount)} long
                </strong>
              </div>
              <div className="detail-group">
                <span>Top driver</span>
                <strong>{commonDelayDrivers[0]?.[0] ?? '--'}</strong>
              </div>
              <div className="detail-group">
                <span>History coverage</span>
                <strong>
                  {Math.round((completeCount / Math.max(filteredRoutes.length, 1)) * 100)}%
                </strong>
              </div>
            </div>
          </article>

          <article className="data-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Watchlist</p>
                <h3>Highest-delay routes</h3>
              </div>
            </div>

          <div className="insight-list">
            {topRiskRoutes.map((route) => (
              <button
                key={route.routeId}
                className="insight-item"
                type="button"
                onClick={() => onSelectRoute(route.routeId)}
              >
                <strong>{route.routeId}</strong>
                <span>
                  {route.combinedAverageDelay.toFixed(1)} min delay · {formatNumber(route.flightsCount)} flights
                </span>
              </button>
            ))}
          </div>
          </article>
        </div>
      </div>

      <article className="data-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Route Table</p>
            <h3>{formatNumber(filteredRoutes.length)} matching routes</h3>
          </div>
          <div className="panel-meta">
            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table data-table--dense">
            <thead>
              <tr>
                <th>Route</th>
                <th>Airports</th>
                <th>Flights</th>
                <th>Delay</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pageRoutes.map((route) => {
                const isSelected = route.routeId === activeRoute?.routeId

                return (
                  <tr
                    key={route.routeId}
                    className={isSelected ? 'data-table__row--selected' : undefined}
                    onClick={() => onSelectRoute(route.routeId)}
                  >
                    <td>
                      <strong>{route.routeId}</strong>
                      <span>{route.routeTitle}</span>
                    </td>
                    <td>
                      {route.originAirport} to {route.destinationAirport}
                      <span>
                        {route.originAirportId} / {route.destAirportId}
                      </span>
                    </td>
                    <td>
                      {formatNumber(route.flightsCount)}
                      <span>{formatNumber(route.dailyCountOfFlights)} daily</span>
                    </td>
                    <td>{route.combinedAverageDelay.toFixed(1)} min</td>
                    <td>
                      {route.delayDriver}
                      <span>{route.operationalStory}</span>
                    </td>
                    <td>
                      <span
                        className={
                          route.delaySeverity === 'high'
                            ? 'status-pill status-pill--alert'
                            : route.delaySeverity === 'moderate'
                              ? 'status-pill status-pill--warn'
                              : 'status-pill status-pill--good'
                        }
                      >
                        {route.delaySeverity}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <button
            className="secondary-button"
            type="button"
            onClick={() => setPage(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>
            Showing {(currentPage - 1) * PAGE_SIZE + 1}-
            {Math.min(currentPage * PAGE_SIZE, filteredRoutes.length)} of{' '}
            {formatNumber(filteredRoutes.length)}
          </span>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setPage(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </article>

      <details className="maintenance-shell">
        <summary className="maintenance-shell__summary">Route Actions</summary>
        <RouteCrudSection
          routes={routes}
          form={routeForm}
          editRouteId={editRouteId}
          onFormChange={onRouteFormChange}
          onSubmit={onRouteSubmit}
          onView={onEditRoute}
          onEdit={onEditRoute}
          onDelete={onDeleteRoute}
          onCancelEdit={onCancelRouteEdit}
        />
      </details>
    </section>
  )
}
