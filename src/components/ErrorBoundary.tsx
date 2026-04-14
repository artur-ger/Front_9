import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallbackTitle?: string
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary:', error, info.componentStack)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <div className="error-boundary" role="alert">
          <p className="error-boundary__title">
            {this.props.fallbackTitle ?? 'Не удалось отобразить сообщения'}
          </p>
          <pre className="error-boundary__msg">{this.state.error.message}</pre>
          <button type="button" className="btn primary" onClick={this.handleRetry}>
            Повторить
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
