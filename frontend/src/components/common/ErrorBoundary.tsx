import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md text-center border border-slate-100">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Something went wrong</h2>
            <p className="text-slate-500 font-medium mb-6">We're sorry, but an unexpected error occurred.</p>
            <button 
              onClick={() => window.location.href = '/'} 
              className="btn-premium px-8 py-3 w-full font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-lg"
            >
              Return to Homepage
            </button>
            <div className="mt-4 p-4 bg-slate-100 rounded-lg text-left overflow-auto text-xs text-slate-500 max-h-32">
              {this.state.error?.toString()}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
