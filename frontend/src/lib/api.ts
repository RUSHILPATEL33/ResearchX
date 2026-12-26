import type { ResearchRequest, ResearchResponse } from '../types/research'

type ResearchErrorKind = 'unavailable' | 'invalid' | 'provider' | 'server'

export class ResearchApiError extends Error {
  readonly kind: ResearchErrorKind

  constructor(
    message: string,
    kind: ResearchErrorKind,
  ) {
    super(message)
    this.name = 'ResearchApiError'
    this.kind = kind
  }
}

const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '')

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${apiBaseUrl}/health`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return false

    const payload: unknown = await response.json()
    return (
      typeof payload === 'object' &&
      payload !== null &&
      'status' in payload &&
      payload.status === 'ok'
    )
  } catch {
    return false
  }
}

function isResearchResponse(value: unknown): value is ResearchResponse {
  if (typeof value !== 'object' || value === null) return false

  const response = value as Record<string, unknown>
  const textFields = [
    'topic',
    'research',
    'analysis',
    'fact_check',
    'final_report',
  ]

  return (
    textFields.every((field) => typeof response[field] === 'string') &&
    Array.isArray(response.sources) &&
    response.sources.every(
      (source) =>
        typeof source === 'object' &&
        source !== null &&
        typeof source.title === 'string' &&
        typeof source.url === 'string' &&
        (source.content === undefined || typeof source.content === 'string'),
    )
  )
}

function errorForStatus(status: number): ResearchApiError {
  if (status === 422) {
    return new ResearchApiError(
      'Enter a valid research topic and try again.',
      'invalid',
    )
  }

  if (status === 429) {
    return new ResearchApiError(
      'The AI provider is rate-limiting requests. Please try again in a little while.',
      'provider',
    )
  }

  if (status === 502 || status === 503 || status === 504) {
    return new ResearchApiError(
      'A research provider is temporarily unavailable. Please try again later.',
      'provider',
    )
  }

  if (status >= 500) {
    return new ResearchApiError(
      'The server could not complete this research request. Please try again.',
      'server',
    )
  }

  return new ResearchApiError(
    'The research request was not accepted. Please check the topic and try again.',
    'invalid',
  )
}

export async function requestResearch(topic: string): Promise<ResearchResponse> {
  const body: ResearchRequest = { topic }
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/research`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ResearchApiError(
      'ResearchX could not reach the backend. Check that the API is running, then try again.',
      'unavailable',
    )
  }

  if (!response.ok) {
    throw errorForStatus(response.status)
  }

  let payload: unknown

  try {
    payload = await response.json()
  } catch {
    throw new ResearchApiError(
      'The backend returned an unreadable response. Please try again.',
      'server',
    )
  }

  if (!isResearchResponse(payload)) {
    throw new ResearchApiError(
      'The backend returned an incomplete research result. Please try again.',
      'server',
    )
  }

  return payload
}
