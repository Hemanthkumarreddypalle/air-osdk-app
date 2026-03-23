import type { InfoCard, SearchEntry, SupportContact } from '../types/app'
import { formatTimestamp } from '../utils/helpers'

type SupportPageProps = {
  supportContacts: SupportContact[]
  recentSearches: SearchEntry[]
  operationCards: InfoCard[]
}

export function SupportPage({
  supportContacts,
  recentSearches,
  operationCards,
}: SupportPageProps) {
  return (
    <div className="page-grid">
      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Customer Support</p>
            <h3>Support details</h3>
          </div>
        </div>
        <div className="support-grid support-grid--stacked">
          {supportContacts.map((contact) => (
            <article key={contact.label} className="support-card">
              <span>{contact.label}</span>
              <strong>{contact.value}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Application Explanation</p>
            <h3>How to present the project</h3>
          </div>
        </div>
        <div className="explanation-card">
          <p>
            The home page explains the product first. Airports and Routes are the two main entities.
            The Connections page shows how one route links two airports and how one airport owns
            many arriving and departing routes. Support is always available for help, search history,
            and chatbot guidance.
          </p>
        </div>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Recent Search Results</p>
            <h3>User activity</h3>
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

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Operational Notes</p>
            <h3>Readable insights for demos</h3>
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
    </div>
  )
}
