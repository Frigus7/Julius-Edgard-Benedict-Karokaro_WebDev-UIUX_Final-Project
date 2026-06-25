import { StrictMode, Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an uncaught runtime error:", error, errorInfo);
  }

  private handleReset = () => {
    try {
      if (typeof window !== 'undefined' && 'localStorage' in window && window.localStorage) {
        window.localStorage.clear();
      }
      window.location.reload();
    } catch (e) {
      console.error("Failed to clear localStorage:", e);
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-rose-50 px-6 py-5 border-b border-rose-100 flex items-center gap-3">
              <span className="p-2 bg-rose-100 text-rose-700 rounded-lg text-lg">⚠️</span>
              <div>
                <h1 className="text-base font-bold text-rose-900">Terjadi Kesalahan Sistem</h1>
                <p className="text-xs text-rose-600 mt-0.5">Aplikasi mengalami kendala saat memuat data</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Aplikasi mendeteksi adanya kegagalan proses atau data lokal yang tidak kompatibel dengan pembaruan terbaru.
              </p>
              
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs text-slate-700 overflow-auto max-h-40 whitespace-pre-wrap">
                {this.state.error?.toString()}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer text-center"
                >
                  Mereset Data &amp; Muat Ulang
                </button>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer text-center"
                >
                  Coba Muat Ulang
                </button>
              </div>
              <p className="text-[10px] text-slate-400 text-center">
                Mereset data akan mengembalikan stok bahan dan absensi karyawan ke pengaturan awal (default).
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
