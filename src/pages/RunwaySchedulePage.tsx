import type { FormEvent } from 'react'
import { RouteCrudSection } from '../components/crud/RouteCrudSection'
import type { ConnectedRoute, RouteFormValues } from '../types/app'

type RunwaySchedulePageProps = {
  routes: ConnectedRoute[]
  routeForm: RouteFormValues
  editRouteId: string | null
  onRouteFormChange: (
    field: keyof RouteFormValues,
    value: string | boolean,
  ) => void
  onRouteSubmit: (event: FormEvent<HTMLFormElement>) => void
  onEditRoute: (route: ConnectedRoute) => void
  onDeleteRoute: (routeId: string) => void
  onCancelRouteEdit: () => void
}

export function RunwaySchedulePage({
  routes,
  routeForm,
  editRouteId,
  onRouteFormChange,
  onRouteSubmit,
  onEditRoute,
  onDeleteRoute,
  onCancelRouteEdit,
}: RunwaySchedulePageProps) {
  return (
    <section className="detail-page detail-stack">
      <div className="detail-grid">
        {routes.slice(0, 3).map((route) => (
          <article key={route.routeId} className="detail-card">
            <h3>
              {route.originAirport} to {route.destinationAirport}
            </h3>
            <p>
              Flights {route.flightsCount} | distance group {route.distanceGroup} | score{' '}
              {route.routeScore.toFixed(1)}
            </p>
            <p>
              {route.departureAirportRecord?.displayAirportName ?? route.originDisplayAirportName}{' '}
              to{' '}
              {route.destinationAirportRecord?.displayAirportName ??
                route.destinationDisplayAirportName}
            </p>
          </article>
        ))}
      </div>

      <RouteCrudSection
        routes={routes}
        form={routeForm}
        editRouteId={editRouteId}
        onFormChange={onRouteFormChange}
        onSubmit={onRouteSubmit}
        onView={() => undefined}
        onEdit={onEditRoute}
        onDelete={onDeleteRoute}
        onCancelEdit={onCancelRouteEdit}
      />
    </section>
  )
}
