import { ExampleAirport, ExampleRoute } from '@run-way-application/sdk'

import { getOntologyClient } from './foundry'
import { mapFoundryAirport, mapFoundryRoute } from './foundryMappers'

const DEFAULT_PAGE_SIZE = 500

type PageResult<T> = {
  data: T[]
  nextPageToken: string | undefined
  totalCount?: string
}

type FetchAllPagesResult<T> = {
  records: T[]
  pageCount: number
  totalCount: number | null
}

async function fetchAllPages<T>(
  fetchPage: (nextPageToken?: string) => Promise<PageResult<T>>,
): Promise<FetchAllPagesResult<T>> {
  const allRecords: T[] = []
  const seenPageTokens = new Set<string>()
  let nextPageToken: string | undefined
  let pageCount = 0
  let totalCount: number | null = null

  while (true) {
    const page = await fetchPage(nextPageToken)
    pageCount += 1
    allRecords.push(...page.data)

    if (totalCount === null && page.totalCount) {
      const parsedTotalCount = Number(page.totalCount)
      totalCount = Number.isFinite(parsedTotalCount) ? parsedTotalCount : null
    }

    if (!page.nextPageToken) {
      return {
        records: allRecords,
        pageCount,
        totalCount,
      }
    }

    if (seenPageTokens.has(page.nextPageToken)) {
      throw new Error('Foundry pagination returned a repeated next page token.')
    }

    seenPageTokens.add(page.nextPageToken)
    nextPageToken = page.nextPageToken
  }
}

export async function loadFoundryDashboardData(pageSize = DEFAULT_PAGE_SIZE) {
  const client = getOntologyClient()
  const [airportResult, routeResult] = await Promise.all([
    fetchAllPages((nextPageToken) =>
      client(ExampleAirport).fetchPage({
        $pageSize: pageSize,
        $nextPageToken: nextPageToken,
      }),
    ),
    fetchAllPages((nextPageToken) =>
      client(ExampleRoute).fetchPage({
        $pageSize: pageSize,
        $nextPageToken: nextPageToken,
      }),
    ),
  ])

  const airports = airportResult.records.map((airport) =>
    mapFoundryAirport(airport as unknown as Record<string, unknown>),
  )
  const routes = routeResult.records.map((route) =>
    mapFoundryRoute(route as unknown as Record<string, unknown>),
  )

  return {
    airports,
    routes,
    diagnostics: {
      airportPages: airportResult.pageCount,
      routePages: routeResult.pageCount,
      airportTotalCount: airportResult.totalCount,
      routeTotalCount: routeResult.totalCount,
    },
  }
}
