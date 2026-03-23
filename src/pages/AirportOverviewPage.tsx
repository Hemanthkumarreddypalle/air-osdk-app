import type { FormEvent } from 'react'
import { AirportCrudSection } from '../components/crud/AirportCrudSection'
import type {
  AirportFormValues,
  ConnectedAirport,
} from '../types/app'

type AirportOverviewPageProps = {
  featuredAirport: ConnectedAirport | null
  airports: ConnectedAirport[]
  airportForm: AirportFormValues
  editAirportId: string | null
  selectedAirportId: string | null
  onSelectAirport: (airportId: string) => void
  onAirportFormChange: (
    field: keyof AirportFormValues,
    value: string | boolean,
  ) => void
  onAirportSubmit: (event: FormEvent<HTMLFormElement>) => void
  onEditAirport: (airport: ConnectedAirport) => void
  onDeleteAirport: (airportId: string) => void
  onCancelAirportEdit: () => void
}

export function AirportOverviewPage({
  featuredAirport,
  airports,
  airportForm,
  editAirportId,
  selectedAirportId,
  onSelectAirport,
  onAirportFormChange,
  onAirportSubmit,
  onEditAirport,
  onDeleteAirport,
  onCancelAirportEdit,
}: AirportOverviewPageProps) {
  return (
    <section className="detail-page detail-stack">
      <div className="airport-overview-panel">
        <div className="airport-selector-card airport-selector-card--compact">
          <label className="airport-selector">
            <span>Active airport relationship view</span>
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
            <h3>Airport object</h3>
            <p>
              {featuredAirport?.displayAirportName ?? 'No airport available'} started on{' '}
              {featuredAirport?.airportStartDate ?? '--'} and is located at{' '}
              {featuredAirport?.geopoint.latitude ?? 0}, {featuredAirport?.geopoint.longitude ?? 0}.
            </p>
          </article>
          <article className="detail-card">
            <h3>Arriving routes</h3>
            <p>
              {featuredAirport?.arrivingRoutes.length ?? 0} linked routes flow into{' '}
              {featuredAirport?.airport ?? '--'} through Airport[arrivingRoutes].
            </p>
          </article>
          <article className="detail-card">
            <h3>Departing routes</h3>
            <p>
              {featuredAirport?.departingRoutes.length ?? 0} linked routes flow out of{' '}
              {featuredAirport?.airport ?? '--'} through Airport[departingRoutes].
            </p>
          </article>
        </div>

        <div className="connection-grid">
          <article className="content-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Arriving Routes</p>
                <h3>Route connections into this airport</h3>
              </div>
            </div>
            <div className="route-link-list">
              {featuredAirport?.arrivingRoutes.map((route) => (
                <article key={route.routeId} className="route-link-card">
                  <div className="route-link-card__top">
                    <span>{route.routeId}</span>
                    <strong>{route.dailyAvgArrDelay.toFixed(1)} min</strong>
                  </div>
                  <h4>{route.routeTitle}</h4>
                  <p>
                    From {route.departureAirportRecord?.displayAirportName ?? route.originDisplayAirportName}
                  </p>
                  <p>Destination connection: Route[destinationAirport]</p>
                </article>
              ))}
            </div>
          </article>

          <article className="content-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Departing Routes</p>
                <h3>Route connections leaving this airport</h3>
              </div>
            </div>
            <div className="route-link-list">
              {featuredAirport?.departingRoutes.map((route) => (
                <article key={route.routeId} className="route-link-card">
                  <div className="route-link-card__top">
                    <span>{route.routeId}</span>
                    <strong>{route.dailyAvgDepDelay.toFixed(1)} min</strong>
                  </div>
                  <h4>{route.routeTitle}</h4>
                  <p>
                    To {route.destinationAirportRecord?.displayAirportName ?? route.destinationDisplayAirportName}
                  </p>
                  <p>Departure connection: Route[departureAirport]</p>
                </article>
              ))}
            </div>
          </article>
        </div>
      </div>

      <AirportCrudSection
        airports={airports}
        form={airportForm}
        editAirportId={editAirportId}
        onFormChange={onAirportFormChange}
        onSubmit={onAirportSubmit}
        onView={() => undefined}
        onEdit={onEditAirport}
        onDelete={onDeleteAirport}
        onCancelEdit={onCancelAirportEdit}
      />
    </section>
  )
}
