import { useState, type FormEvent } from 'react'
import type { ConnectedRoute, RouteFormValues } from '../../types/app'

const PAGE_SIZE = 10

type RouteCrudSectionProps = {
  routes: ConnectedRoute[]
  form: RouteFormValues
  editRouteId: string | null
  onFormChange: (field: keyof RouteFormValues, value: string | boolean) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onView: (route: ConnectedRoute) => void
  onEdit: (route: ConnectedRoute) => void
  onDelete: (routeId: string) => void
  onCancelEdit: () => void
}

export function RouteCrudSection({
  routes,
  form,
  editRouteId,
  onFormChange,
  onSubmit,
  onView,
  onEdit,
  onDelete,
  onCancelEdit,
}: RouteCrudSectionProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(Math.ceil(routes.length / PAGE_SIZE), 1)
  const currentPage = Math.min(page, totalPages)
  const pageRoutes = routes.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  return (
    <section className="crud-layout">
      <article className="data-panel crud-form-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Route CRUD</p>
            <h3>{editRouteId ? 'Update route record' : 'Create route record'}</h3>
          </div>
        </div>

        <form className="crud-form" onSubmit={onSubmit}>
          <label>
            Route ID
            <input
              value={form.routeId}
              onChange={(event) => onFormChange('routeId', event.target.value)}
            />
          </label>
          <label>
            Route title
            <input
              value={form.routeTitle}
              onChange={(event) => onFormChange('routeTitle', event.target.value)}
            />
          </label>
          <label>
            Origin airport
            <input
              value={form.originAirport}
              onChange={(event) =>
                onFormChange('originAirport', event.target.value.toUpperCase())
              }
            />
          </label>
          <label>
            Origin airport ID
            <input
              value={form.originAirportId}
              onChange={(event) => onFormChange('originAirportId', event.target.value)}
            />
          </label>
          <label>
            Origin display name
            <input
              value={form.originDisplayAirportName}
              onChange={(event) =>
                onFormChange('originDisplayAirportName', event.target.value)
              }
            />
          </label>
          <label>
            Origin city
            <input
              value={form.originDisplayAirportCityNameFull}
              onChange={(event) =>
                onFormChange('originDisplayAirportCityNameFull', event.target.value)
              }
            />
          </label>
          <label>
            Origin geopoint
            <input
              value={form.originGeopoint}
              placeholder="17.2403, 78.4294"
              onChange={(event) => onFormChange('originGeopoint', event.target.value)}
            />
          </label>
          <label>
            Origin latitude
            <input
              type="number"
              step="0.0001"
              value={form.originLatitude}
              onChange={(event) => onFormChange('originLatitude', event.target.value)}
            />
          </label>
          <label>
            Origin longitude
            <input
              type="number"
              step="0.0001"
              value={form.originLongitude}
              onChange={(event) => onFormChange('originLongitude', event.target.value)}
            />
          </label>
          <label>
            Destination airport
            <input
              value={form.destinationAirport}
              onChange={(event) =>
                onFormChange('destinationAirport', event.target.value.toUpperCase())
              }
            />
          </label>
          <label>
            Destination airport ID
            <input
              value={form.destAirportId}
              onChange={(event) => onFormChange('destAirportId', event.target.value)}
            />
          </label>
          <label>
            Destination display name
            <input
              value={form.destinationDisplayAirportName}
              onChange={(event) =>
                onFormChange('destinationDisplayAirportName', event.target.value)
              }
            />
          </label>
          <label>
            Destination city
            <input
              value={form.destinationDisplayAirportCityNameFull}
              onChange={(event) =>
                onFormChange('destinationDisplayAirportCityNameFull', event.target.value)
              }
            />
          </label>
          <label>
            Destination geopoint
            <input
              value={form.destinationGeopoint}
              placeholder="25.2532, 55.3657"
              onChange={(event) =>
                onFormChange('destinationGeopoint', event.target.value)
              }
            />
          </label>
          <label>
            Destination latitude
            <input
              type="number"
              step="0.0001"
              value={form.destinationLatitude}
              onChange={(event) =>
                onFormChange('destinationLatitude', event.target.value)
              }
            />
          </label>
          <label>
            Destination longitude
            <input
              type="number"
              step="0.0001"
              value={form.destinationLongitude}
              onChange={(event) =>
                onFormChange('destinationLongitude', event.target.value)
              }
            />
          </label>
          <label>
            Distance
            <input
              type="number"
              value={form.distance}
              onChange={(event) => onFormChange('distance', event.target.value)}
            />
          </label>
          <label>
            Distance group
            <input
              type="number"
              value={form.distanceGroup}
              onChange={(event) => onFormChange('distanceGroup', event.target.value)}
            />
          </label>
          <label>
            Flights count
            <input
              type="number"
              value={form.flightsCount}
              onChange={(event) => onFormChange('flightsCount', event.target.value)}
            />
          </label>
          <label>
            Avg departure delay
            <input
              type="number"
              step="0.1"
              value={form.averageDepDelay}
              onChange={(event) => onFormChange('averageDepDelay', event.target.value)}
            />
          </label>
          <label>
            Avg arrival delay
            <input
              type="number"
              step="0.1"
              value={form.averageArrDelay}
              onChange={(event) => onFormChange('averageArrDelay', event.target.value)}
            />
          </label>
          <label>
            Daily avg departure delay
            <input
              type="number"
              step="0.1"
              value={form.dailyAvgDepDelay}
              onChange={(event) => onFormChange('dailyAvgDepDelay', event.target.value)}
            />
          </label>
          <label>
            Daily avg arrival delay
            <input
              type="number"
              step="0.1"
              value={form.dailyAvgArrDelay}
              onChange={(event) => onFormChange('dailyAvgArrDelay', event.target.value)}
            />
          </label>
          <label>
            Avg elapsed time
            <input
              type="number"
              value={form.averageActualElapsedTime}
              onChange={(event) =>
                onFormChange('averageActualElapsedTime', event.target.value)
              }
            />
          </label>
          <label>
            Elapsed std deviation
            <input
              type="number"
              value={form.actualElapsedTimeStandardDeviation}
              onChange={(event) =>
                onFormChange(
                  'actualElapsedTimeStandardDeviation',
                  event.target.value,
                )
              }
            />
          </label>
          <label>
            Daily flights
            <input
              type="number"
              value={form.dailyCountOfFlights}
              onChange={(event) =>
                onFormChange('dailyCountOfFlights', event.target.value)
              }
            />
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.completeFlightHistory}
              onChange={(event) =>
                onFormChange('completeFlightHistory', event.target.checked)
              }
            />
            Complete flight history
          </label>

          <div className="crud-actions">
            <button className="primary-button" type="submit">
              {editRouteId ? 'Update route' : 'Create route'}
            </button>
            {editRouteId ? (
              <button className="secondary-button" type="button" onClick={onCancelEdit}>
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>
      </article>

      <article className="data-panel crud-table-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Route Actions</p>
            <h3>Quick maintenance view</h3>
          </div>
          <div className="panel-meta">
            <span>Page {currentPage} of {totalPages}</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Route</th>
                <th>Airport links</th>
                <th>Distance</th>
                <th>Daily flights</th>
                <th>Avg delay</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRoutes.map((route) => (
                <tr key={route.routeId}>
                  <td>
                    <strong>{route.originAirport} to {route.destinationAirport}</strong>
                    <span>{route.routeTitle}</span>
                  </td>
                  <td>
                    {route.originAirportId} to {route.destAirportId}
                  </td>
                  <td>{route.distance} km</td>
                  <td>{route.dailyCountOfFlights}</td>
                  <td>{((route.averageArrDelay + route.averageDepDelay) / 2).toFixed(1)} min</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" onClick={() => onView(route)}>
                        View
                      </button>
                      <button type="button" onClick={() => onEdit(route)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => onDelete(route.routeId)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
            {Math.min(currentPage * PAGE_SIZE, routes.length)} of {routes.length}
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

        <div className="inline-summary">
          <strong>{routes.length} route records available for local editing</strong>
          <p>
            These CRUD changes currently stay inside the browser session and local storage until
            Foundry write operations are added.
          </p>
        </div>
      </article>
    </section>
  )
}
