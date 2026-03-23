import type { AirportSummary, ConnectedAirport } from '../types/app'

type SafetyCenterPageProps = {
  airports: ConnectedAirport[]
  airportSummaries: AirportSummary[]
}

export function SafetyCenterPage({
  airports,
  airportSummaries,
}: SafetyCenterPageProps) {
  return (
    <section className="detail-page">
      <div className="detail-grid">
        {airports.map((airport) => {
          const summary = airportSummaries.find(
            (entry) => entry.airport.airportId === airport.airportId,
          )

          return (
            <article key={airport.airportId} className="detail-card">
              <h3>{airport.airport}</h3>
              <p>
                {airport.displayCityMarketNameFull} | lat {airport.latitude} | long{' '}
                {airport.longitude}
              </p>
              <p>
                Avg arr delay {airport.averageArrDelay} min | avg dep delay{' '}
                {airport.averageDepDelay} min | related routes {summary?.routeCount ?? 0}
              </p>
              <p>
                Daily avg arr delay {airport.dailyAvgArrDelay} | daily avg dep delay{' '}
                {airport.dailyAvgDepDelay}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
