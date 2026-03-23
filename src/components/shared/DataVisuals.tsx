function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  }
}

function describeArc(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(centerX, centerY, radius, endAngle)
  const end = polarToCartesian(centerX, centerY, radius, startAngle)
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'

  return [
    `M ${centerX} ${centerY}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    'Z',
  ].join(' ')
}

type DonutSegment = {
  label: string
  value: number
  tone: 'primary' | 'secondary'
  onClick?: () => void
}

type DonutChartCardProps = {
  title: string
  subtitle: string
  segments: [DonutSegment, DonutSegment]
}

export function DonutChartCard({
  title,
  subtitle,
  segments,
}: DonutChartCardProps) {
  const total = Math.max(segments[0].value + segments[1].value, 1)
  const primaryAngle = (segments[0].value / total) * 360

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Donut Chart</p>
          <h3>{title}</h3>
          <p className="simple-copy">{subtitle}</p>
        </div>
      </div>

      <div className="interactive-pie-layout">
        <svg className="interactive-pie" viewBox="0 0 220 220" role="img" aria-label={title}>
          <path
            d={describeArc(110, 110, 92, 0, primaryAngle)}
            className={`pie-slice pie-slice--${segments[0].tone}`}
            onClick={segments[0].onClick}
          />
          <path
            d={describeArc(110, 110, 92, primaryAngle, 360)}
            className={`pie-slice pie-slice--${segments[1].tone}`}
            onClick={segments[1].onClick}
          />
          <circle cx="110" cy="110" r="52" fill="#ffffff" />
          <text x="110" y="104" textAnchor="middle" className="pie-total-label">
            Total
          </text>
          <text x="110" y="126" textAnchor="middle" className="pie-total-value">
            {segments[0].value + segments[1].value}
          </text>
        </svg>

        <div className="pie-legend">
          {segments.map((segment) => (
            <button
              key={segment.label}
              type="button"
              className="legend-card"
              onClick={segment.onClick}
            >
              <span className={`legend-dot legend-dot--${segment.tone}`} />
              <div>
                <strong>{segment.label}</strong>
                <p>{segment.value}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

type BarChartItem = {
  label: string
  value: number
  meta: string
  onClick?: () => void
}

type BarChartCardProps = {
  title: string
  subtitle: string
  items: BarChartItem[]
}

export function BarChartCard({ title, subtitle, items }: BarChartCardProps) {
  const maxValue = Math.max(...items.map((item) => item.value), 1)

  return (
    <section className="content-card page-span-full">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Bar Chart</p>
          <h3>{title}</h3>
          <p className="simple-copy">{subtitle}</p>
        </div>
      </div>

      <div className="bar-chart">
        {items.map((item) => (
          <button
            key={`${item.label}-${item.meta}`}
            type="button"
            className="bar-chart__row"
            onClick={item.onClick}
          >
            <div className="bar-chart__text">
              <strong>{item.label}</strong>
              <span>{item.meta}</span>
            </div>
            <div className="bar-chart__track">
              <div
                className="bar-chart__fill"
                style={{ width: `${Math.max((item.value / maxValue) * 100, 8)}%` }}
              />
            </div>
            <strong className="bar-chart__value">{item.value}</strong>
          </button>
        ))}
      </div>
    </section>
  )
}
