import type { ConnectedRoute } from '../types/app'

type TerminalGuidePageProps = {
  arrivingRoutes: ConnectedRoute[]
}

export function TerminalGuidePage({ arrivingRoutes }: TerminalGuidePageProps) {
  return (
    <section className="detail-page">
      <div className="detail-grid">
        {arrivingRoutes.map((route) => (
          <article key={route.routeId} className="detail-card">
            <h3>{route.routeTitle}</h3>
            <p>
              {route.originDisplayAirportCityNameFull} to{' '}
              {route.destinationDisplayAirportCityNameFull}
            </p>
            <p>
              {route.distance} km | avg elapsed time {route.averageActualElapsedTime} min
            </p>
            <p>
              Departure airport: {route.departureAirportRecord?.displayAirportName ?? route.originDisplayAirportName}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
