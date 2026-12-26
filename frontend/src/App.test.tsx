import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { requestResearch, ResearchApiError } from './lib/api'
import type { ResearchResponse } from './types/research'

vi.mock('./lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/api')>()
  return {
    ...actual,
    requestResearch: vi.fn(),
  }
})

const researchResult: ResearchResponse = {
  topic: 'How do source-preserving workflows improve research?',
  research: 'Sources are retained for review.',
  analysis: 'Preserved references support later verification.',
  fact_check:
    'Claim R1: References can be reviewed.\\nClassification: SUPPORTED\\nEvidence: The source describes review.\\nSources: 1',
  final_report: `# Executive Summary

Source references can be reviewed after the report is written. [R1]

## Evidence table

| Claim | Status |
| --- | --- |
| R1 | Supported |
`,
  sources: [
    {
      title: 'Research source',
      url: 'https://example.com/research',
      content: 'A concise source excerpt.',
    },
  ],
}

const mockRequestResearch = vi.mocked(requestResearch)

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

beforeEach(() => {
  mockRequestResearch.mockReset()
})

describe('ResearchX dashboard', () => {
  it('can hide and restore the sidebar from the top bar', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const sidebar = container.querySelector('#workspace-sidebar')
    const hideButton = screen.getByRole('button', { name: 'Hide sidebar' })

    expect(sidebar).not.toHaveAttribute('hidden')
    expect(hideButton).toHaveAttribute('aria-expanded', 'true')

    await user.click(hideButton)

    const showButton = screen.getByRole('button', { name: 'Show sidebar' })
    expect(sidebar).toHaveAttribute('hidden')
    expect(showButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(showButton)
    expect(sidebar).not.toHaveAttribute('hidden')
    expect(screen.getByRole('button', { name: 'Hide sidebar' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('validates an empty topic without making a request', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Start research' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Add a research topic before continuing.',
    )
    expect(
      screen.getByText('Completed briefs appear here during this session.'),
    ).toBeInTheDocument()
    expect(mockRequestResearch).not.toHaveBeenCalled()
  })

  it('shows loading state, prevents a duplicate request, and renders report and sources', async () => {
    const user = userEvent.setup()
    let resolveResearch!: (value: ResearchResponse) => void
    mockRequestResearch.mockReturnValue(
      new Promise<ResearchResponse>((resolve) => {
        resolveResearch = resolve
      }),
    )
    render(<App />)

    await user.type(
      screen.getByRole('textbox', { name: 'Research topic' }),
      '  How do source-preserving workflows improve research?  ',
    )
    await user.click(screen.getByRole('button', { name: 'Start research' }))

    expect(screen.getByText('Research in progress')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'New investigation' }),
    ).toBeDisabled()
    expect(mockRequestResearch).toHaveBeenCalledTimes(1)
    expect(mockRequestResearch).toHaveBeenCalledWith(
      'How do source-preserving workflows improve research?',
    )

    resolveResearch(researchResult)
    expect(
      await screen.findByRole('heading', { name: 'Executive Summary' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(
      screen.getByText('Source references can be reviewed after the report is written. [R1]'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Sources/ }))
    const sourcePanel = screen.getByRole('tabpanel', { name: /Sources/ })
    const sourceLink = within(sourcePanel).getByRole('link', {
      name: 'https://example.com/research',
    })
    expect(sourceLink).toHaveAttribute('href', 'https://example.com/research')
    expect(sourceLink).toHaveAttribute('target', '_blank')
    expect(sourceLink).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('shows a friendly backend error without exposing details', async () => {
    const user = userEvent.setup()
    mockRequestResearch.mockRejectedValue(
      new ResearchApiError(
        'ResearchX could not reach the backend. Check that the API is running, then try again.',
        'unavailable',
      ),
    )
    render(<App />)

    await user.type(
      screen.getByRole('textbox', { name: 'Research topic' }),
      'A valid topic',
    )
    await user.click(screen.getByRole('button', { name: 'Start research' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'ResearchX could not reach the backend.',
    )
    expect(screen.queryByText('private connection detail')).not.toBeInTheDocument()
  })

  it('lists completed research and reopens a selected result', async () => {
    const user = userEvent.setup()
    const secondResult: ResearchResponse = {
      ...researchResult,
      topic: 'A second completed investigation',
      final_report: '# Second brief\n\nA separate completed report. [R1]',
    }
    mockRequestResearch
      .mockResolvedValueOnce(researchResult)
      .mockResolvedValueOnce(secondResult)
    render(<App />)

    const input = screen.getByRole('textbox', { name: 'Research topic' })
    await user.type(input, researchResult.topic)
    await user.click(screen.getByRole('button', { name: 'Start research' }))
    await screen.findByText('Source references can be reviewed after the report is written. [R1]')

    await user.click(
      screen.getByRole('button', { name: 'New investigation' }),
    )
    const newInput = screen.getByRole('textbox', { name: 'Research topic' })
    await user.type(newInput, secondResult.topic)
    await user.click(screen.getByRole('button', { name: 'Start research' }))
    await screen.findByText('A separate completed report. [R1]')

    await user.click(
      screen.getByRole('button', { name: 'Recent research' }),
    )
    const recentPanel = within(
      screen.getByRole('region', { name: 'Session research' }),
    )
    const earlierResearch = recentPanel.getByRole('button', {
      name: new RegExp(researchResult.topic),
    })
    expect(
      recentPanel.getByRole('button', { name: new RegExp(secondResult.topic) }),
    ).toHaveAttribute('aria-current', 'page')
    await user.click(earlierResearch)

    expect(
      screen.getByRole('button', { name: new RegExp(researchResult.topic) }),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      screen.getByRole('heading', { name: researchResult.topic }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Source references can be reviewed after the report is written. [R1]'),
    ).toBeInTheDocument()
  })

  it('navigates between workspace sections and labels storage limits honestly', async () => {
    const user = userEvent.setup()
    render(<App />)

    const sidebar = within(
      screen.getByRole('navigation', { name: 'Research workspace' }),
    )
    await user.click(sidebar.getByRole('button', { name: 'Saved reports' }))
    expect(
      screen.getByRole('heading', { name: 'Saved reports are not enabled.' }),
    ).toBeInTheDocument()

    await user.click(sidebar.getByRole('button', { name: 'Research library' }))
    expect(
      screen.getByRole('heading', { name: 'Research library' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Completed briefs appear here during this session.'),
    ).toBeInTheDocument()

    await user.click(sidebar.getByRole('button', { name: 'About ResearchX' }))
    expect(
      screen.getByRole('heading', {
        name: 'Research deeper. Verify every claim.',
      }),
    ).toBeInTheDocument()

    await user.click(sidebar.getByRole('button', { name: 'Overview' }))
    expect(
      screen.getByRole('heading', { name: 'Start with the question.' }),
    ).toBeInTheDocument()
  })

  it('copies the report and downloads a Markdown file', async () => {
    const user = userEvent.setup()
    const clipboardDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      'clipboard',
    )
    const createObjectUrlDescriptor = Object.getOwnPropertyDescriptor(
      URL,
      'createObjectURL',
    )
    const writeText = vi.fn().mockResolvedValue(undefined)
    const createObjectURL = vi.fn().mockReturnValue('blob:researchx-report')

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    })
    const clickLink = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.download).toBe(
          'researchx-how-do-source-preserving-workflows-improve-research.md',
        )
      })

    try {
      mockRequestResearch.mockResolvedValue(researchResult)
      render(<App />)

      const userInput = screen.getByRole('textbox', { name: 'Research topic' })
      await user.type(userInput, 'How do source-preserving workflows improve research?')
      await user.click(screen.getByRole('button', { name: 'Start research' }))
      await screen.findByRole('heading', { name: 'Executive Summary' })

      await user.click(screen.getByRole('button', { name: 'Copy final report' }))
      expect(writeText).toHaveBeenCalledWith(researchResult.final_report)
      expect(screen.getByRole('button', { name: 'Copy final report' })).toHaveTextContent(
        'Copied',
      )

      await user.click(screen.getByRole('button', { name: 'Download .md' }))
      expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob))
      expect(clickLink).toHaveBeenCalledOnce()
    } finally {
      if (clipboardDescriptor) {
        Object.defineProperty(navigator, 'clipboard', clipboardDescriptor)
      } else {
        Reflect.deleteProperty(navigator, 'clipboard')
      }

      if (createObjectUrlDescriptor) {
        Object.defineProperty(URL, 'createObjectURL', createObjectUrlDescriptor)
      } else {
        Reflect.deleteProperty(URL, 'createObjectURL')
      }
    }
  })
})
