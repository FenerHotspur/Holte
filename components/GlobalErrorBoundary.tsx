import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: any;
  errorInfo: ErrorInfo | null;
}

// Fixed: Explicitly extending React.Component to ensure standard class properties like setState and props are available to TypeScript
export class GlobalErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Fixed: Correctly calling setState from the component's base class
    this.setState({ errorInfo });
    console.error("Critical BiblioQuest Error:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleHardReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Unknown System Fault";
      if (this.state.error) {
          if (this.state.error instanceof Error) {
              errorMessage = this.state.error.message;
          } else if (typeof this.state.error === 'object') {
              try {
                  errorMessage = JSON.stringify(this.state.error);
              } catch (e) {
                  errorMessage = String(this.state.error);
              }
          } else {
              errorMessage = String(this.state.error);
          }
      }
      
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 p-4 font-sans">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8 text-center border border-gray-200 dark:border-slate-800">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-red-600 dark:text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              System Anomaly
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm leading-relaxed">
              The application encountered a critical fault. The self-repair protocol has been engaged.
            </p>
            
            <div className="space-y-3">
              <button 
                onClick={this.handleReload}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh Protocols
              </button>
              
              <button 
                onClick={this.handleHardReset}
                className="w-full py-3 bg-white dark:bg-slate-800 border-2 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:border-red-200 hover:text-red-600 dark:hover:border-red-900/50 dark:hover:text-red-500 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Factory Reset (Clear Cache)
              </button>
            </div>
            
            <div className="mt-8 p-3 bg-gray-100 dark:bg-slate-950 rounded-lg border border-gray-200 dark:border-slate-800 text-left overflow-hidden">
                <p className="text-[10px] text-gray-500 font-mono break-all leading-tight">
                    DEBUG_LOG: {errorMessage}
                </p>
            </div>
          </div>
        </div>
      );
    }

    // Fixed: Correctly returning children through the component's props property
    return this.props.children;
  }
}