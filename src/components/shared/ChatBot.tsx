import type { FormEvent } from 'react'
import type { ChatMessage } from '../../types/app'

type ChatBotProps = {
  isOpen: boolean
  chatInput: string
  messages: ChatMessage[]
  onToggle: () => void
  onInputChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function ChatBot({
  isOpen,
  chatInput,
  messages,
  onToggle,
  onInputChange,
  onSubmit,
}: ChatBotProps) {
  return (
    <>
      <button
        className="chat-toggle"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span aria-hidden="true">?</span>
        <span>Chat bot</span>
      </button>

      {isOpen ? (
        <section className="chat-panel">
          <div className="chat-header">
            <div>
              <strong>SkyPort Assistant</strong>
              <p>Ask about terminals, routes, runway status, or support.</p>
            </div>
            <button type="button" onClick={onToggle}>
              Close
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((message) => (
              <article
                key={message.id}
                className={
                  message.role === 'assistant'
                    ? 'chat-bubble assistant'
                    : 'chat-bubble user'
                }
              >
                {message.text}
              </article>
            ))}
          </div>

          <form className="chat-form" onSubmit={onSubmit}>
            <input
              type="text"
              placeholder="Type a message"
              value={chatInput}
              onChange={(event) => onInputChange(event.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </section>
      ) : null}
    </>
  )
}
