import { afterEach, describe, expect, it, vi } from 'vitest'
import { requestResearch, ResearchApiError } from './api'
import type { ResearchResponse } from '../types/research'

const response: ResearchResponse = {
  topic: 'A focused topic',
  research: 'Findings',
  analysis: 'Analysis',
  fact_check: 'Fact check',
  final_report: '# Report',
  sources: [
    {
      title: 'Source title',
      url: 'https://example.com/source',
      content: 'Source content',
    },
  ],
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('requestResearch', () => {
  it('posts the topic and returns all typed research fields', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(response), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(requestResearch('A focused topic')).resolves.toEqual(response)

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ]
    expect(url).toMatch(/\/research$/)
    expect(options.method).toBe('POST')
    expect(options.headers).toEqual({ 'Content-Type': 'application/json' })
    expect(options.body).toBe(JSON.stringify({ topic: 'A focused topic' }))
  })

  it.each([
    [422, 'invalid'],
    [429, 'provider'],
    [502, 'provider'],
    [500, 'server'],
  ] as const)(
    'maps HTTP %s to a safe %s error',
    async (status, kind) => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(
          new Response('{"detail":"sensitive backend details"}', { status }),
        ),
      )

      await expect(requestResearch('A focused topic')).rejects.toMatchObject({
        kind,
        message: expect.not.stringContaining('sensitive backend details'),
      })
    },
  )

  it('reports an unavailable backend without exposing fetch errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('private connection detail')),
    )

    await expect(requestResearch('A focused topic')).rejects.toMatchObject({
      name: 'ResearchApiError',
      kind: 'unavailable',
      message: expect.not.stringContaining('private connection detail'),
    })
  })

  it('rejects an incomplete success response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('{"topic":"missing required fields"}', { status: 200 }),
      ),
    )

    await expect(requestResearch('A focused topic')).rejects.toMatchObject({
      name: ResearchApiError.name,
      kind: 'server',
    })
  })
})
