import { LoaderCircle, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'

interface ResearchFormProps {
  topic: string
  onTopicChange: (topic: string) => void
  onSubmit: (topic: string) => void
  isLoading: boolean
}

export function ResearchForm({
  topic,
  onTopicChange,
  onSubmit,
  isLoading,
}: ResearchFormProps) {
  const [validationMessage, setValidationMessage] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedTopic = topic.trim()

    if (!trimmedTopic) {
      setValidationMessage('Add a research topic before continuing.')
      return
    }

    setValidationMessage(null)
    onSubmit(trimmedTopic)
  }

  function handleTopicChange(value: string) {
    onTopicChange(value)
    if (value.trim()) setValidationMessage(null)
  }

  return (
    <form className="research-form" onSubmit={handleSubmit}>
      <label className="input-label" htmlFor="research-topic">
        Research topic
      </label>
      <div className={`textarea-wrap ${validationMessage ? 'textarea-invalid' : ''}`}>
        <textarea
          id="research-topic"
          name="topic"
          rows={2}
          maxLength={500}
          placeholder="What would you like to research today?"
          value={topic}
          onChange={(event) => handleTopicChange(event.target.value)}
          disabled={isLoading}
          aria-invalid={Boolean(validationMessage)}
          aria-describedby="topic-hint topic-count topic-error"
        />
        <div className="textarea-meta">
          <span id="topic-hint">A question, idea, or subject to explore</span>
          <span id="topic-count">{topic.length}/500</span>
        </div>
      </div>

      {validationMessage && (
        <p className="field-error" id="topic-error" role="alert">
          {validationMessage}
        </p>
      )}

      <div className="form-actions">
        <span className="form-note">
          <span className="form-note-dot" />
          Source-backed findings and claim checks
        </span>
        <button className="research-button" type="submit" disabled={isLoading}>
          {isLoading ? (
            <LoaderCircle className="spin-icon" size={17} aria-hidden="true" />
          ) : (
            <Search size={16} aria-hidden="true" />
          )}
          <span>{isLoading ? 'Researching…' : 'Start research'}</span>
        </button>
      </div>
    </form>
  )
}
