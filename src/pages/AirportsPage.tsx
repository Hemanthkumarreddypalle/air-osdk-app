import { useDeferredValue, useMemo, useState, type FormEvent } from 'react'
import { AirportCrudSection } from '../components/crud/AirportCrudSection'
import type { AirportFormValues, ConnectedAirport, ConnectedRoute } from '../types/app'

type AirportsPageProps = {
  featuredAirport: ConnectedAirport | null
  airports: ConnectedAirport[]
  selectedAirportId: string | null
  airportForm: AirportFormValues
  editAirportId: string | null
  onSelectAirport: (airportId: string) => void
  onClearAirportSelection: () => void
  onOpenRoute: (routeId: string) => void
  onAirportFormChange: (
    field: keyof AirportFormValues,
    value: string | boolean,
  ) => void
  onAirportSubmit: (event: FormEvent<HTMLFormElement>) => void
  onEditAirport: (airport: ConnectedAirport) => void
  onDeleteAirport: (airportId: string) => void
  onCancelAirportEdit: () => void
}

const PAGE_SIZE = 10

function dedupeRoutes(routes: ConnectedRoute[]) {
  return Array.from(new Map(routes.map((route) => [route.routeId, route])).values())
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

function getAverageAirportDelay(airport: ConnectedAirport) {
  return (airport.averageArrDelay + airport.averageDepDelay) / 2
}

export function AirportsPage({
  featuredAirport,
  airports,
  selectedAirportId,
  airportForm,
  editAirportId,
  onSelectAirport,
  onClearAirportSelection,
  onOpenRoute,
  onAirportFormChange,
  onAirportSubmit,
  onEditAirport,
  onDeleteAirport,
  onCancelAirportEdit,
}: AirportsPageProps) {
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('all')
  const [historyFilter, setHistoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('traffic')
  const [page, setPage] = useState(1)
  const deferredQuery = useDeferredValue(query)

  const stateOptions = useMemo(
    () =>
      Array.from(
        new Set(
          airports
            .map((airport) => airport.airportStateCode || airport.airportStateName)
            .filter(Boolean),
        ),
      ).sort(),
    [airports],
  )

  const filteredAirports = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase()

    return [...airports]
      .filter((airport) => {
        const matchesQuery =
          !normalizedQuery ||
          [
            airport.airport,
            airport.airportId,
            airport.displayAirportName,
            airport.displayAirportCityNameFull,
            airport.airportStateCode,
            airport.airportStateName,
          ]
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery)
        const matchesState =
          stateFilter === 'all' ||
          (airport.airportStateCode || airport.airportStateName) === stateFilter
        const matchesHistory =
          historyFilter === 'all' ||
          (historyFilter === 'complete' && airport.completeFlightHistory) ||
          (historyFilter === 'partial' && !airport.completeFlightHistory)

        return matchesQuery && matchesState && matchesHistory
      })
      .sort((left, right) => {
        if (sortBy === 'delay') {
          return getAverageAirportDelay(right) - getAverageAirportDelay(left)
        }

        if (sortBy === 'links') {
          return right.totalLinkedRoutes - left.totalLinkedRoutes
        }

        if (sortBy === 'name') {
          return left.displayAirportName.localeCompare(right.displayAirportName)
        }

        return right.dailyCountOfFlights - left.dailyCountOfFlights
      })
  }, [airports, deferredQuery, historyFilter, sortBy, stateFilter])

  const totalPages = Math.max(Math.ceil(filteredAirports.length / PAGE_SIZE), 1)
  const currentPage = Math.min(page, totalPages)
  const pageAirports = filteredAirports.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )
  const activeAirport =
    featuredAirport ??
    filteredAirports.find((airport) => airport.airportId === selectedAirportId) ??
    pageAirports[0] ??
    null

  const linkedRoutes = activeAirport
    ? dedupeRoutes([...activeAirport.arrivingRoutes, ...activeAirport.departingRoutes]).sort(
        (left, right) => right.flightsCount - left.flightsCount,
      )
    : []

  const heavyCount = filteredAirports.filter((airport) => airport.trafficIntensity === 'heavy').length
  const steadyCount = filteredAirports.filter((airport) => airport.trafficIntensity === 'steady').length
  const lightCount = filteredAirports.filter((airport) => airport.trafficIntensity === 'light').length
  const completeCount = filteredAirports.filter((airport) => airport.completeFlightHistory).length
  const averageArrivalDelay =
    filteredAirports.reduce((total, airport) => total + airport.averageArrDelay, 0) /
    Math.max(filteredAirports.length, 1)
  const averageDepartureDelay =
    filteredAirports.reduce((total, airport) => total + airport.averageDepDelay, 0) /
    Math.max(filteredAirports.length, 1)
  const averageAirportDelay =
    filteredAirports.reduce((total, airport) => total + getAverageAirportDelay(airport), 0) /
    Math.max(filteredAirports.length, 1)
  const topDelayAirports = [...filteredAirports]
    .sort((left, right) => getAverageAirportDelay(right) - getAverageAirportDelay(left))
    .slice(0, 5)
  const commonDelayDrivers = Array.from(
    filteredAirports.reduce((drivers, airport) => {
      drivers.set(airport.delayDriver, (drivers.get(airport.delayDriver) ?? 0) + 1)
      return drivers
    }, new Map<string, number>()),
  )
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
  const hasActiveFilters =
    query.trim().length > 0 ||
    stateFilter !== 'all' ||
    historyFilter !== 'all' ||
    sortBy !== 'traffic' ||
    selectedAirportId !== null

  function clearFilters() {
    setQuery('')
    setStateFilter('all')
    setHistoryFilter('all')
    setSortBy('traffic')
    setPage(1)
    onClearAirportSelection()
  }

  return (
    <section className="page-section">
      <div className="utility-header">
        <div>
          <p className="eyebrow">Airports</p>
          <h2>Airport Operations</h2>
          <p>Filter airports, inspect performance, and jump into connected routes.</p>
        </div>
        <div className="utility-header__stats">
          <div className="utility-stat">
            <span>Filtered</span>
            <strong>{formatNumber(filteredAirports.length)}</strong>
          </div>
          <div className="utility-stat">
            <span>Heavy hubs</span>
            <strong>{formatNumber(heavyCount)}</strong>
          </div>
          <div className="utility-stat">
            <span>Avg delay</span>
            <strong>{averageAirportDelay.toFixed(1)} min</strong>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <label className="field-control field-control--wide">
          <span>Search airports</span>
          <input
            type="search"
            placeholder="Code, name, city, state"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
          />
        </label>

        <label className="field-control">
          <span>State</span>
          <select
            value={stateFilter}
            onChange={(event) => {
              setStateFilter(event.target.value)
              setPage(1)
            }}
          >
            <option value="all">All states</option>
            {stateOptions.map((state) => (
              <option key={state} value={state}>
                {state}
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
            <option value="traffic">Daily flights</option>
            <option value="delay">Combined delay</option>
            <option value="links">Linked routes</option>
            <option value="name">Name</option>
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
              <p className="eyebrow">Selected Airport</p>
              <h3>
                {activeAirport?.airport ?? '--'} ·{' '}
                {activeAirport?.displayAirportName ?? 'No airport selected'}
              </h3>
            </div>
          </div>

          <div className="mini-metric-grid">
            <div className="mini-metric">
              <span>Daily flights</span>
              <strong>{formatNumber(activeAirport?.dailyCountOfFlights ?? 0)}</strong>
            </div>
            <div className="mini-metric">
              <span>Traffic level</span>
              <strong>{activeAirport?.trafficIntensity ?? '--'}</strong>
            </div>
            <div className="mini-metric">
              <span>Arrivals</span>
              <strong>{formatNumber(activeAirport?.arrivingFlightCount ?? 0)}</strong>
            </div>
            <div className="mini-metric">
              <span>Departures</span>
              <strong>{formatNumber(activeAirport?.departingFlightCount ?? 0)}</strong>
            </div>
          </div>

          <div className="detail-stack">
            <div className="detail-group">
              <span>Delay driver</span>
              <strong>{activeAirport?.delayDriver ?? '--'}</strong>
            </div>
            <div className="detail-group">
              <span>Location</span>
              <strong>
                {activeAirport?.displayAirportCityNameFull ?? '--'}
                {activeAirport
                  ? `, ${activeAirport.airportStateCode || activeAirport.airportStateName || '--'}`
                  : ''}
              </strong>
            </div>
          </div>

          <div className="section-heading section-heading--nested">
            <div>
              <p className="eyebrow">Related Routes</p>
              <h3>Top connected corridors</h3>
            </div>
          </div>

          <div className="list-table">
            {linkedRoutes.length ? (
              linkedRoutes.slice(0, 4).map((route) => (
                <button
                  key={route.routeId}
                  className="list-table__row"
                  type="button"
                  onClick={() => onOpenRoute(route.routeId)}
                >
                  <div>
                    <strong>{route.routeId}</strong>
                    <span>
                      {route.originAirport} to {route.destinationAirport}
                    </span>
                  </div>
                  <div className="list-table__metrics">
                    <span>{formatNumber(route.flightsCount)} flights</span>
                    <span>{route.combinedAverageDelay.toFixed(1)} min delay</span>
                  </div>
                </button>
              ))
            ) : (
              <p className="empty-state">No linked routes available for the current selection.</p>
            )}
          </div>
        </article>
        <div className="story-cluster__aside">
          <article className="data-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Quick Signals</p>
                <h3>Current airport slice</h3>
              </div>
            </div>

            <div className="detail-stack">
              <div className="detail-group">
                <span>Traffic mix</span>
                <strong>
                  {formatNumber(heavyCount)} heavy · {formatNumber(steadyCount)} steady ·{' '}
                  {formatNumber(lightCount)} light
                </strong>
              </div>
              <div className="detail-group">
                <span>Delay mix</span>
                <strong>
                  {averageArrivalDelay.toFixed(1)} min arrival ·{' '}
                  {averageDepartureDelay.toFixed(1)} min departure
                </strong>
              </div>
              <div className="detail-group">
                <span>Top driver</span>
                <strong>{commonDelayDrivers[0]?.[0] ?? '--'}</strong>
              </div>
              <div className="detail-group">
                <span>History coverage</span>
                <strong>
                  {Math.round((completeCount / Math.max(filteredAirports.length, 1)) * 100)}%
                </strong>
              </div>
            </div>
          </article>

          <article className="data-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Watchlist</p>
                <h3>Highest-delay airports</h3>
              </div>
            </div>

            <div className="insight-list">
              {topDelayAirports.map((airport) => (
                <button
                  key={airport.airportId}
                  className="insight-item"
                  type="button"
                  onClick={() => onSelectAirport(airport.airportId)}
                >
                  <strong>
                    {airport.airport} · {airport.displayAirportName}
                  </strong>
                  <span>
                    {getAverageAirportDelay(airport).toFixed(1)} min average delay ·{' '}
                    {formatNumber(airport.totalLinkedRoutes)} linked routes
                  </span>
                </button>
              ))}
            </div>
          </article>
        </div>
      </div>

      <article className="data-panel data-panel--table">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Airport Table</p>
            <h3>{formatNumber(filteredAirports.length)} matching airports</h3>
          </div>
          <div className="panel-meta">
            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table data-table--dense data-table--compact">
            <thead>
              <tr>
                <th>Code</th>
                <th>Airport</th>
                <th>Location</th>
                <th>Daily flights</th>
                <th>Avg delay</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pageAirports.map((airport) => {
                const isSelected = airport.airportId === activeAirport?.airportId

                return (
                  <tr
                    key={airport.airportId}
                    className={isSelected ? 'data-table__row--selected' : undefined}
                    onClick={() => onSelectAirport(airport.airportId)}
                  >
                    <td>
                      <strong>{airport.airport}</strong>
                    </td>
                    <td>
                      <strong>{airport.displayAirportName}</strong>
                      <span>{airport.airportId}</span>
                    </td>
                    <td>
                      {airport.displayAirportCityNameFull}
                      <span>{airport.airportStateCode || airport.airportStateName}</span>
                    </td>
                    <td>{formatNumber(airport.dailyCountOfFlights)}</td>
                    <td>{getAverageAirportDelay(airport).toFixed(1)} min</td>
                    <td>
                      {airport.delayDriver}
                      <span>{formatNumber(airport.totalLinkedRoutes)} linked routes</span>
                    </td>
                    <td>
                      <span
                        className={
                          airport.completeFlightHistory
                            ? 'status-pill status-pill--good'
                            : 'status-pill'
                        }
                      >
                        {airport.completeFlightHistory ? 'Complete' : 'Partial'}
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
            {Math.min(currentPage * PAGE_SIZE, filteredAirports.length)} of{' '}
            {formatNumber(filteredAirports.length)}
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
        <summary className="maintenance-shell__summary">Airport Actions</summary>
        <AirportCrudSection
          airports={airports}
          form={airportForm}
          editAirportId={editAirportId}
          onFormChange={onAirportFormChange}
          onSubmit={onAirportSubmit}
          onView={onEditAirport}
          onEdit={onEditAirport}
          onDelete={onDeleteAirport}
          onCancelEdit={onCancelAirportEdit}
        />
      </details>
    </section>
  )
}
