import type { ConnectedAirport, ConnectedRoute } from '../types/app'

type ConnectionsPageProps = {
  featuredAirport: ConnectedAirport | null
  airports: ConnectedAirport[]
  routes: ConnectedRoute[]
  selectedAirportId: string | null
  onSelectAirport: (airportId: string) => void
}

export function ConnectionsPage({
  featuredAirport,
  airports,
  routes,
  selectedAirportId,
  onSelectAirport,
}: ConnectionsPageProps) {
  return (
    <section className="detail-page detail-stack">
      <div className="airport-selector-card airport-selector-card--compact">
        <label className="airport-selector">
          <span>Select airport to view relationships</span>
          <select
            value={selectedAirportId ?? ''}
            onChange={(event) => onSelectAirport(event.target.value)}
          >
            {airports.map((airport) => (
              <option key={airport.airportId} value={airport.airportId}>
                {airport.airport} - {airport.displayAirportName}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="detail-grid">
        <article className="detail-card">
          <h3>Airport to Route relationship</h3>
          <p>
            One airport can have many arriving routes and many departing routes. That is why the
            airport side exposes `arrivingRoutes` and `departingRoutes`.
          </p>
        </article>
        <article className="detail-card">
          <h3>Route to Airport relationship</h3>
          <p>
            One route connects exactly two airports: one departure airport and one destination airport.
          </p>
        </article>
        <article className="detail-card">
          <h3>Selected connection summary</h3>
          <p>
            {featuredAirport?.displayAirportName ?? '--'} links to{' '}
            {featuredAirport?.totalLinkedRoutes ?? 0} route relationships in total.
          </p>
        </article>
      </div>

      <div className="connection-grid">
        <article className="content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Airport[arrivingRoutes]</p>
              <h3>Routes arriving into the selected airport</h3>
            </div>
          </div>
          <div className="route-link-list">
            {featuredAirport?.arrivingRoutes.map((route) => (
              <article key={route.routeId} className="route-link-card">
                <div className="route-link-card__top">
                  <span>{route.routeId}</span>
                  <strong>{route.destinationAirport}</strong>
                </div>
                <h4>{route.routeTitle}</h4>
                <p>
                  Departure: {route.departureAirportRecord?.displayAirportName ?? route.originDisplayAirportName}
                </p>
              </article>
            ))}
          </div>
        </article>

        <article className="content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Airport[departingRoutes]</p>
              <h3>Routes leaving the selected airport</h3>
            </div>
          </div>
          <div className="route-link-list">
            {featuredAirport?.departingRoutes.map((route) => (
              <article key={route.routeId} className="route-link-card">
                <div className="route-link-card__top">
                  <span>{route.routeId}</span>
                  <strong>{route.originAirport}</strong>
                </div>
                <h4>{route.routeTitle}</h4>
                <p>
                  Destination: {route.destinationAirportRecord?.displayAirportName ?? route.destinationDisplayAirportName}
                </p>
              </article>
            ))}
          </div>
        </article>
      </div>

      <article className="content-card page-span-full">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Route Examples</p>
            <h3>Plain-language route to airport mapping</h3>
          </div>
        </div>
        <div className="route-link-list route-link-list--wide">
          {routes.slice(0, 4).map((route) => (
            <article key={route.routeId} className="route-link-card">
              <div className="route-link-card__top">
                <span>{route.routeId}</span>
                <strong>{route.routeScore.toFixed(1)}</strong>
              </div>
              <h4>{route.routeTitle}</h4>
              <p>
                `Route[departureAirport]` points to{' '}
                {route.departureAirportRecord?.displayAirportName ?? route.originDisplayAirportName}
              </p>
              <p>
                `Route[destinationAirport]` points to{' '}
                {route.destinationAirportRecord?.displayAirportName ?? route.destinationDisplayAirportName}
              </p>
            </article>
          ))}
        </div>
      </article>
    </section>
  )
}
