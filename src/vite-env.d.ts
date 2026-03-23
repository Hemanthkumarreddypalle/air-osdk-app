/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FOUNDRY_API_URL?: string
  readonly VITE_FOUNDRY_CLIENT_ID?: string
  readonly VITE_FOUNDRY_ONTOLOGY_RID?: string
  readonly VITE_FOUNDRY_REDIRECT_URL?: string
  readonly VITE_FOUNDRY_SCOPES?: string
  readonly VITE_FOUNDRY_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
