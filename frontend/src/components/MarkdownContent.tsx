import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownContentProps {
  content: string
}

function safeExternalUrl(href?: string): string | undefined {
  if (!href) return undefined

  try {
    const url = new URL(href)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : undefined
  } catch {
    return undefined
  }
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  if (!content.trim()) {
    return <p className="empty-copy">No content was returned for this section.</p>
  }

  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const safeHref = safeExternalUrl(href)

            return safeHref ? (
              <a href={safeHref} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
