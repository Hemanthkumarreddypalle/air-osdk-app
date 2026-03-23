import type { ReactNode } from 'react'
import { appPages, pageDetails } from '../../data/navigation'
import type { PageId } from '../../types/app'

type DashboardLayoutProps = {
  activeUserName: string
  currentPage: PageId
  onOpenPage: (pageId: PageId) => void
  children: ReactNode
}

export function DashboardLayout({
  activeUserName,
  currentPage,
  onOpenPage,
  children,
}: DashboardLayoutProps) {
  const currentPageDetail = pageDetails[currentPage]

  return (
    <main className="app-shell">
      <header className="console-header">
        <button
          className="console-brand"
          type="button"
          onClick={() => onOpenPage('home')}
        >
          <span className="console-brand__badge" aria-hidden="true">
            RW
          </span>
          <span className="console-brand__text">
            <strong>Runway Data Console</strong>
            <span>Foundry-backed airport and route intelligence</span>
          </span>
        </button>

        <nav className="console-nav" aria-label="Main navigation">
          {appPages.map((page) => (
            <button
              key={page.id}
              className={currentPage === page.id ? 'console-tab console-tab--active' : 'console-tab'}
              type="button"
              onClick={() => onOpenPage(page.id)}
            >
              <span>{page.title}</span>
              <small>{page.description}</small>
            </button>
          ))}
        </nav>

        <div className="console-presence">
          <span className="console-presence__label">Data Mode</span>
          <strong>{activeUserName}</strong>
        </div>
      </header>

      <section className="page-hero">
        <p className="eyebrow">{currentPageDetail.eyebrow}</p>
        <div className="page-hero__body">
          <div>
            <h1>{currentPageDetail.title}</h1>
            <p>{currentPageDetail.summary}</p>
          </div>
        </div>
      </section>

      {children}
    </main>
  )
}
