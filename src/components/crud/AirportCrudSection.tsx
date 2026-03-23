import { useState, type FormEvent } from 'react'
import type {
  AirportFormValues,
  ConnectedAirport,
} from '../../types/app'

const PAGE_SIZE = 10

type AirportCrudSectionProps = {
  airports: ConnectedAirport[]
  form: AirportFormValues
  editAirportId: string | null
  onFormChange: (field: keyof AirportFormValues, value: string | boolean) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onView: (airport: ConnectedAirport) => void
  onEdit: (airport: ConnectedAirport) => void
  onDelete: (airportId: string) => void
  onCancelEdit: () => void
}

export function AirportCrudSection({
  airports,
  form,
  editAirportId,
  onFormChange,
  onSubmit,
  onView,
  onEdit,
  onDelete,
  onCancelEdit,
}: AirportCrudSectionProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(Math.ceil(airports.length / PAGE_SIZE), 1)
  const currentPage = Math.min(page, totalPages)
  const pageAirports = airports.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  return (
    <section className="crud-layout">
      <article className="data-panel crud-form-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Airport CRUD</p>
            <h3>{editAirportId ? 'Update airport record' : 'Create airport record'}</h3>
          </div>
        </div>

        <form className="crud-form" onSubmit={onSubmit}>
          <label>
            Airport ID
            <input
              value={form.airportId}
              onChange={(event) => onFormChange('airportId', event.target.value)}
            />
          </label>
          <label>
            Airport code
            <input
              value={form.airport}
              onChange={(event) => onFormChange('airport', event.target.value.toUpperCase())}
            />
          </label>
          <label>
            Display airport name
            <input
              value={form.displayAirportName}
              onChange={(event) =>
                onFormChange('displayAirportName', event.target.value)
              }
            />
          </label>
          <label>
            Airport city
            <input
              value={form.displayAirportCityNameFull}
              onChange={(event) =>
                onFormChange('displayAirportCityNameFull', event.target.value)
              }
            />
          </label>
          <label>
            Market name
            <input
              value={form.displayCityMarketNameFull}
              onChange={(event) =>
                onFormChange('displayCityMarketNameFull', event.target.value)
              }
            />
          </label>
          <label>
            Airport start date
            <input
              type="date"
              value={form.airportStartDate}
              onChange={(event) =>
                onFormChange('airportStartDate', event.target.value)
              }
            />
          </label>
          <label>
            State code
            <input
              value={form.airportStateCode}
              onChange={(event) =>
                onFormChange('airportStateCode', event.target.value.toUpperCase())
              }
            />
          </label>
          <label>
            State name
            <input
              value={form.airportStateName}
              onChange={(event) =>
                onFormChange('airportStateName', event.target.value)
              }
            />
          </label>
          <label>
            Geopoint
            <input
              value={form.geopoint}
              placeholder="17.2403, 78.4294"
              onChange={(event) => onFormChange('geopoint', event.target.value)}
            />
          </label>
          <label>
            Latitude
            <input
              type="number"
              step="0.0001"
              value={form.latitude}
              onChange={(event) => onFormChange('latitude', event.target.value)}
            />
          </label>
          <label>
            Longitude
            <input
              type="number"
              step="0.0001"
              value={form.longitude}
              onChange={(event) => onFormChange('longitude', event.target.value)}
            />
          </label>
          <label>
            Arriving flights
            <input
              type="number"
              value={form.arrivingFlightCount}
              onChange={(event) =>
                onFormChange('arrivingFlightCount', event.target.value)
              }
            />
          </label>
          <label>
            Departing flights
            <input
              type="number"
              value={form.departingFlightCount}
              onChange={(event) =>
                onFormChange('departingFlightCount', event.target.value)
              }
            />
          </label>
          <label>
            Avg arrival delay
            <input
              type="number"
              step="0.1"
              value={form.averageArrDelay}
              onChange={(event) =>
                onFormChange('averageArrDelay', event.target.value)
              }
            />
          </label>
          <label>
            Avg departure delay
            <input
              type="number"
              step="0.1"
              value={form.averageDepDelay}
              onChange={(event) =>
                onFormChange('averageDepDelay', event.target.value)
              }
            />
          </label>
          <label>
            Daily avg arrival delay
            <input
              type="number"
              step="0.1"
              value={form.dailyAvgArrDelay}
              onChange={(event) =>
                onFormChange('dailyAvgArrDelay', event.target.value)
              }
            />
          </label>
          <label>
            Daily avg departure delay
            <input
              type="number"
              step="0.1"
              value={form.dailyAvgDepDelay}
              onChange={(event) =>
                onFormChange('dailyAvgDepDelay', event.target.value)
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
              {editAirportId ? 'Update airport' : 'Create airport'}
            </button>
            {editAirportId ? (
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
            <p className="eyebrow">Airport Actions</p>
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
                <th>Airport</th>
                <th>City</th>
                <th>Start date</th>
                <th>Daily flights</th>
                <th>Avg arr delay</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageAirports.map((airport) => (
                <tr key={airport.airportId}>
                  <td>
                    <strong>{airport.airport}</strong>
                    <span>{airport.displayAirportName}</span>
                  </td>
                  <td>{airport.displayAirportCityNameFull}</td>
                  <td>{airport.airportStartDate}</td>
                  <td>{airport.dailyCountOfFlights}</td>
                  <td>{airport.averageArrDelay} min</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" onClick={() => onView(airport)}>
                        View
                      </button>
                      <button type="button" onClick={() => onEdit(airport)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => onDelete(airport.airportId)}>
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
            {Math.min(currentPage * PAGE_SIZE, airports.length)} of {airports.length}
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
          <strong>{airports.length} airport records available for local editing</strong>
          <p>
            These CRUD changes still update local application state. Foundry write-back is not
            connected yet.
          </p>
        </div>
      </article>
    </section>
  )
}
