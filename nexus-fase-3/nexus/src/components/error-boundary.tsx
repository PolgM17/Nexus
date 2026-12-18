import { Component, type ErrorInfo, type ReactNode } from 'react'

type State = { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[NEXUS] Error no controlado', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="max-w-md">
          <h1 className="text-lg font-semibold">Algo ha fallado</h1>
          <p className="mt-2 text-sm text-fg-muted">Se ha producido un error inesperado. Tus datos están a salvo.</p>
          <pre className="mt-4 max-h-32 overflow-auto rounded-lg bg-bg-subtle p-3 text-left font-mono text-xs text-fg-muted">
            {this.state.error.message}
          </pre>
          <button onClick={() => window.location.reload()} className="mt-4 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface-hover">
            Recargar
          </button>
        </div>
      </div>
    )
  }
}
