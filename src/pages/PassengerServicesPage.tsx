import type { InfoCard, SearchEntry, SupportContact } from '../types/app'
import { formatTimestamp } from '../utils/helpers'

type PassengerServicesPageProps = {
  operationCards: InfoCard[]
  supportContacts: SupportContact[]
  recentSearches: SearchEntry[]
}

export function PassengerServicesPage({
  operationCards,
  supportContacts,
  recentSearches,
}: PassengerServicesPageProps) {
  return (
    <div className="page-grid">
      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Passenger Experience</p>
            <h3>Support updates</h3>
          </div>
        </div>
        <div className="operation-list">
          {operationCards.map((card) => (
            <article key={card.title} className="operation-card">
              <h4>{card.title}</h4>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Contact Support</p>
            <h3>Direct customer support channels</h3>
          </div>
        </div>
        <div className="support-grid">
          {supportContacts.map((contact) => (
            <article key={contact.label} className="support-card">
              <span>{contact.label}</span>
              <strong>{contact.value}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="content-card page-span-full">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Search History</p>
            <h3>Recent search results for service teams</h3>
          </div>
        </div>
        <div className="recent-list">
          {recentSearches.map((entry) => (
            <article key={entry.id} className="recent-card">
              <div>
                <strong>{entry.title}</strong>
                <p>{entry.details}</p>
              </div>
              <span>{formatTimestamp(entry.timestamp)}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
