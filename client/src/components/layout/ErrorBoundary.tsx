import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="pixel-panel max-w-md w-full p-8 text-center space-y-4 border-rose-400">
            <span className="pixel-tag text-rose-300">SYSTEM GLITCH</span>
            <h1 className="font-display text-2xl font-bold text-white">Something went wrong</h1>
            <p className="text-xs text-slate-300 font-mono">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="game-btn-primary !text-xs"
            >
              <RotateCcw className="w-4 h-4" /> Reload CODEVERSE
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
