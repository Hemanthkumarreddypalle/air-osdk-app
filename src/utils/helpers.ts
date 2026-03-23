export function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? (JSON.parse(stored) as T) : fallback
  } catch {
    return fallback
  }
}

export function getChatResponse(message: string) {
  const normalized = message.toLowerCase()

  if (normalized.includes('runway')) {
    return 'Runway 09 is currently prioritized for departures, while maintenance on the secondary strip starts after 23:30.'
  }

  if (normalized.includes('terminal')) {
    return 'Terminal 2 is best for international check-in, premium lounges, and assisted baggage support.'
  }

  if (normalized.includes('support') || normalized.includes('contact')) {
    return 'You can reach support at +91 40 5555 0180 or mail support@skyportairhub.com for traveler help.'
  }

  if (
    normalized.includes('flight') ||
    normalized.includes('route') ||
    normalized.includes('travel')
  ) {
    return 'Use the home page planner to set your location, origin, destination, and travel date. I will also keep those searches in your recent history.'
  }

  return 'I can answer about airport pages, runway pages, support contacts, and trip planning. Try asking about terminals or runway timing.'
}
