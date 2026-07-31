import React, { StrictMode, ReactNode, ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Handle extension-related port disconnect errors gracefully
if (typeof window !== 'undefined') {
 window.addEventListener('error', (event) => {
 if (
 event.message?.includes('disconnected port') ||
 event.message?.includes('Extension context invalidated')
 ) {
 event.preventDefault();
 event.stopImmediatePropagation();
 }
 });

 window.addEventListener('unhandledrejection', (event) => {
 if (
 event.reason?.message?.includes('disconnected port') ||
 event.reason?.message?.includes('Extension context invalidated')
 ) {
 event.preventDefault();
 event.stopImmediatePropagation();
 }
 });
}

interface ErrorBoundaryProps {
 children: ReactNode;
}

interface ErrorBoundaryState {
 hasError: boolean;
 error?: Error;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
 state: ErrorBoundaryState;
 props: ErrorBoundaryProps;

 constructor(props: ErrorBoundaryProps) {
 super(props);
 this.props = props;
 this.state = { hasError: false };
 }

 static getDerivedStateFromError(error: Error): ErrorBoundaryState | null {
 if (
 error.message?.includes('disconnected port') ||
 error.message?.includes('Extension context invalidated')
 ) {
 return null; // Ignore this error
 }
 return { hasError: true, error };
 }

 componentDidCatch(error: Error, errorInfo: ErrorInfo) {
 if (
 error.message?.includes('disconnected port') ||
 error.message?.includes('Extension context invalidated')
 ) {
 return;
 }
 console.error('App Error Boundary caught an error:', error, errorInfo);
 }

 render() {
 if (this.state.hasError) {
 return (
 <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
 <div className="bg-card p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-4 border border-border">
 <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto">
 <span className="material-symbols-outlined text-2xl">warning</span>
 </div>
 <h2 className="text-lg font-bold text-gray-800 ">
 Terjadi Kesalahan Aplikasi
 </h2>
 <p className="text-xs text-muted-foreground leading-relaxed">
 Sistem mendeteksi kendala sementara. Silakan muat ulang halaman untuk melanjutkan.
 </p>
 <button
 onClick={() => window.location.reload()}
 className="px-5 py-2.5 bg-primary text-primary-foreground hover:bg-blue-900 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
 >
 Muat Ulang Halaman
 </button>
 </div>
 </div>
 );
 }

 return this.props.children;
 }
}

createRoot(document.getElementById('root')!).render(
 <StrictMode>
 <ErrorBoundary>
 <App />
 </ErrorBoundary>
 </StrictMode>,
);



