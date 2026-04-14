import { lazy, memo, Suspense } from 'react'

const MarkdownBody = lazy(() => import('./MarkdownBody'))

interface Props {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export const MessageBubble = memo(function MessageBubble({ role, content }: Props) {
  if (role === 'assistant') {
    return (
      <div className="bubble assistant">
        <Suspense fallback={<p className="md-fallback">{content}</p>}>
          <MarkdownBody content={content} />
        </Suspense>
      </div>
    )
  }

  return (
    <div className={`bubble ${role}`}>
      <p>{content}</p>
    </div>
  )
})
