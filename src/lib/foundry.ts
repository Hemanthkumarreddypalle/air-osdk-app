import { createClient } from '@osdk/client'
import * as FoundryPlatform from '@osdk/foundry'
import { createPublicOauthClient } from '@osdk/oauth'
import { symbolClientContext, type SharedClient } from '@osdk/shared.client2'
import { $ontologyRid } from '@run-way-application/sdk'

const DEFAULT_FOUNDRY_URL =
  'https://hemanthkumarreddypalle.euw-3.palantirfoundry.co.uk'
const DEFAULT_CLIENT_ID = '8166ee65ff00726eb7d1d21bc220a5bc'
const DEFAULT_SCOPES = [
  'api:use-ontologies-read',
]

type FoundryConfig = {
  apiUrl: string
  clientId: string
  ontologyRid: string
  redirectUrl: string
  scopes: string[]
  url: string
}

let oauthClient: ReturnType<typeof createPublicOauthClient> | null = null
let ontologyClient: ReturnType<typeof createClient> | null = null

function getBrowserOrigin() {
  if (typeof window === 'undefined') {
    return 'http://localhost:8080'
  }

  return window.location.origin
}

function getDefaultRedirectUrl() {
  return `${getBrowserOrigin()}/auth/callback`
}

function getDefaultApiUrl(url: string) {
  if (import.meta.env.DEV) {
    return `${getBrowserOrigin()}/foundry`
  }

  return url
}

function getPostLoginUrl() {
  if (typeof window === 'undefined') {
    return `${getBrowserOrigin()}/`
  }

  return window.location.toString()
}

function getScopes() {
  const configuredScopes = import.meta.env.VITE_FOUNDRY_SCOPES

  if (!configuredScopes) {
    return DEFAULT_SCOPES
  }

  const scopes = configuredScopes
    .split(',')
    .map((scope) => scope.trim())
    .filter(Boolean)

  return scopes.length > 0 ? scopes : DEFAULT_SCOPES
}

export function getFoundryConfig(): FoundryConfig {
  const url = import.meta.env.VITE_FOUNDRY_URL ?? DEFAULT_FOUNDRY_URL

  return {
    apiUrl: import.meta.env.VITE_FOUNDRY_API_URL ?? getDefaultApiUrl(url),
    clientId: import.meta.env.VITE_FOUNDRY_CLIENT_ID ?? DEFAULT_CLIENT_ID,
    ontologyRid: import.meta.env.VITE_FOUNDRY_ONTOLOGY_RID ?? $ontologyRid,
    redirectUrl: import.meta.env.VITE_FOUNDRY_REDIRECT_URL ?? getDefaultRedirectUrl(),
    scopes: getScopes(),
    url,
  }
}

export function getFoundryOauthClient() {
  if (!oauthClient) {
    const { clientId, redirectUrl, scopes, url } = getFoundryConfig()

    oauthClient = createPublicOauthClient(clientId, url, redirectUrl, {
      postLoginPage: getPostLoginUrl(),
      scopes,
      useHistory: true,
    })
  }

  return oauthClient
}

export function getOntologyClient() {
  if (!ontologyClient) {
    const { apiUrl, ontologyRid } = getFoundryConfig()

    ontologyClient = createClient(apiUrl, ontologyRid, getFoundryOauthClient())
  }

  return ontologyClient
}

export function getFoundryPlatformClient(): SharedClient {
  const { apiUrl } = getFoundryConfig()

  return {
    [symbolClientContext]: {
      baseUrl: apiUrl,
      fetch: globalThis.fetch.bind(globalThis),
      tokenProvider: getFoundryOauthClient(),
    },
  }
}

export { FoundryPlatform }
