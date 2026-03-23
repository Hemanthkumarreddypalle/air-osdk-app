import type { ConnectedRoute } from '../types/app'

type RunwayOperationsPageProps = {
  departingRoutes: ConnectedRoute[]
}

export function RunwayOperationsPage({
  departingRoutes,
}: RunwayOperationsPageProps) {
  return (
    <section className="detail-page">
      <div className="detail-grid">
        {departingRoutes.map((route) => (
          <article key={route.routeId} className="detail-card">
            <h3>{route.routeTitle}</h3>
            <p>
              Daily flights {route.dailyCountOfFlights} | dep delay{' '}
              {route.averageDepDelay} min | arr delay {route.averageArrDelay} min
            </p>
            <p>
              Destination airport: {route.destinationAirportRecord?.displayAirportName ?? route.destinationDisplayAirportName}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
