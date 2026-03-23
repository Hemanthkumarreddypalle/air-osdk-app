import type {
  ConnectedAirport,
  ConnectedRoute,
  DashboardSnapshot,
} from '../types/app'

type HomePageProps = {
  connectedAirports: ConnectedAirport[]
  connectedRoutes: ConnectedRoute[]
  dashboardSnapshot: DashboardSnapshot
  onOpenAirports: () => void
  onOpenRoutes: () => void
  onOpenAirport: (airportId: string) => void
  onOpenRoute: (routeId: string) => void
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`
}

export function HomePage({
  connectedAirports,
  connectedRoutes,
  dashboardSnapshot,
  onOpenAirports,
  onOpenRoutes,
  onOpenAirport,
  onOpenRoute,
}: HomePageProps) {
  const topAirports = [...connectedAirports]
    .sort((left, right) => right.dailyCountOfFlights - left.dailyCountOfFlights)
    .slice(0, 5)
  const topRoutes = [...connectedRoutes]
    .sort((left, right) => right.flightsCount - left.flightsCount)
    .slice(0, 5)
  const delayedRoutes = connectedRoutes.filter((route) => route.delaySeverity === 'high')
  const moderateRoutes = connectedRoutes.filter((route) => route.delaySeverity === 'moderate')
  const lowDelayRoutes = connectedRoutes.filter((route) => route.delaySeverity === 'low')
  const heavyAirports = connectedAirports.filter((airport) => airport.trafficIntensity === 'heavy')
  const steadyAirports = connectedAirports.filter((airport) => airport.trafficIntensity === 'steady')
  const lightAirports = connectedAirports.filter((airport) => airport.trafficIntensity === 'light')
  const averageRouteDelay =
    connectedRoutes.reduce((total, route) => total + route.combinedAverageDelay, 0) /
    Math.max(connectedRoutes.length, 1)
  const completeHistoryCoverage =
    (dashboardSnapshot.completeHistoryAirportCount / Math.max(connectedAirports.length, 1)) *
    100
  const mostCommonDelayDrivers = Array.from(
    connectedRoutes.reduce((drivers, route) => {
      drivers.set(route.delayDriver, (drivers.get(route.delayDriver) ?? 0) + 1)
      return drivers
    }, new Map<string, number>()),
  )
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)

  return (
    <section className="page-section">
      <div className="overview-hero">
        <div className="overview-hero__copy">
          <p className="eyebrow">Storyline</p>
          <h2>The network story starts with pressure, movement, and where delays concentrate.</h2>
          <p>
            Airports show where traffic pressure builds. Routes show how that pressure travels
            across the network. Use the two data pages to move from high-level signals into record-level details and maintenance actions.
          </p>
        </div>

        <div className="overview-hero__actions">
          <button className="primary-button" type="button" onClick={onOpenAirports}>
            Open airports
          </button>
          <button className="secondary-button" type="button" onClick={onOpenRoutes}>
            Open routes
          </button>
        </div>
      </div>

      <div className="metric-grid">
        <article className="metric-card metric-card--accent">
          <span>Total Airports</span>
          <strong>{formatNumber(connectedAirports.length)}</strong>
          <p>Airport records currently driving the network story.</p>
        </article>
        <article className="metric-card">
          <span>Total Routes</span>
          <strong>{formatNumber(connectedRoutes.length)}</strong>
          <p>Route records available to trace how performance moves between airports.</p>
        </article>
        <article className="metric-card">
          <span>Avg Route Delay</span>
          <strong>{averageRouteDelay.toFixed(1)} min</strong>
          <p>Combined departure and arrival delay across the observed route set.</p>
        </article>
        <article className="metric-card">
          <span>History Coverage</span>
          <strong>{formatPercent(completeHistoryCoverage)}</strong>
          <p>Airports with complete historical coverage in the ontology.</p>
        </article>
      </div>

      <div className="visual-grid">
        <article className="visual-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Visualization</p>
              <h3>Route delay mix</h3>
            </div>
          </div>

          <div className="story-bars">
            {[
              { label: 'High delay', value: delayedRoutes.length, tone: 'high' },
              { label: 'Moderate delay', value: moderateRoutes.length, tone: 'moderate' },
              { label: 'Low delay', value: lowDelayRoutes.length, tone: 'low' },
            ].map((item) => (
              <div key={item.label} className="story-bar">
                <div className="story-bar__label">
                  <span>{item.label}</span>
                  <strong>{formatNumber(item.value)}</strong>
                </div>
                <div className="story-bar__track">
                  <div
                    className={`story-bar__fill story-bar__fill--${item.tone}`}
                    style={{
                      width: `${Math.max((item.value / Math.max(connectedRoutes.length, 1)) * 100, item.value ? 10 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="visual-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Visualization</p>
              <h3>Airport traffic mix</h3>
            </div>
          </div>

          <div className="story-bars">
            {[
              { label: 'Heavy hubs', value: heavyAirports.length, tone: 'high' },
              { label: 'Steady nodes', value: steadyAirports.length, tone: 'moderate' },
              { label: 'Light nodes', value: lightAirports.length, tone: 'low' },
            ].map((item) => (
              <div key={item.label} className="story-bar">
                <div className="story-bar__label">
                  <span>{item.label}</span>
                  <strong>{formatNumber(item.value)}</strong>
                </div>
                <div className="story-bar__track">
                  <div
                    className={`story-bar__fill story-bar__fill--${item.tone}`}
                    style={{
                      width: `${Math.max((item.value / Math.max(connectedAirports.length, 1)) * 100, item.value ? 10 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="visual-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Delay Reasons</p>
              <h3>Most common route explanations</h3>
            </div>
          </div>

          <div className="reason-list">
            {mostCommonDelayDrivers.map(([reason, count]) => (
              <div key={reason} className="reason-item">
                <strong>{reason}</strong>
                <span>{formatNumber(count)} routes</span>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="data-split">
        <article className="data-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Airports</p>
              <h3>Where pressure concentrates</h3>
            </div>
            <button className="secondary-button" type="button" onClick={onOpenAirports}>
              Explore all
            </button>
          </div>

          <div className="list-table">
            {topAirports.map((airport) => (
              <button
                key={airport.airportId}
                className="list-table__row"
                type="button"
                onClick={() => onOpenAirport(airport.airportId)}
              >
                <div>
                  <strong>
                    {airport.airport} · {airport.displayAirportName}
                  </strong>
                  <span>{airport.operationalStory}</span>
                </div>
                <div className="list-table__metrics">
                  <span>{formatNumber(airport.dailyCountOfFlights)} daily flights</span>
                  <span>{airport.delayDriver}</span>
                </div>
              </button>
            ))}
          </div>
        </article>

        <article className="data-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Routes</p>
              <h3>How delays move through the network</h3>
            </div>
            <button className="secondary-button" type="button" onClick={onOpenRoutes}>
              Explore all
            </button>
          </div>

          <div className="list-table">
            {topRoutes.map((route) => (
              <button
                key={route.routeId}
                className="list-table__row"
                type="button"
                onClick={() => onOpenRoute(route.routeId)}
              >
                <div>
                  <strong>{route.routeId}</strong>
                  <span>{route.operationalStory}</span>
                </div>
                <div className="list-table__metrics">
                  <span>{formatNumber(route.flightsCount)} flights</span>
                  <span>{route.delayDriver}</span>
                </div>
              </button>
            ))}
          </div>
        </article>
      </div>
    </section>
  )
}
