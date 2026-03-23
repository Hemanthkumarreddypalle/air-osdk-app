type DetailWindowItem = {
  label: string
  value: string
}

type DetailWindowProps = {
  title: string
  subtitle: string
  items: DetailWindowItem[]
  onClose: () => void
}

export function DetailWindow({
  title,
  subtitle,
  items,
  onClose,
}: DetailWindowProps) {
  return (
    <section className="detail-window-backdrop" onClick={onClose}>
      <article className="detail-window" onClick={(event) => event.stopPropagation()}>
        <div className="detail-window__header">
          <div>
            <p className="eyebrow">Related Data</p>
            <h3>{title}</h3>
            <p className="detail-window__subtitle">{subtitle}</p>
          </div>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="detail-window__list">
          {items.length ? (
            items.map((item) => (
              <article key={`${item.label}-${item.value}`} className="detail-window__item">
                <strong>{item.label}</strong>
                <p>{item.value}</p>
              </article>
            ))
          ) : (
            <p className="simple-copy">No related data found.</p>
          )}
        </div>
      </article>
    </section>
  )
}
