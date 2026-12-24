import { Component, StrictMode } from 'react';
import type { ErrorInfo, PropsWithChildren } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

type BoundaryState = { hasError: boolean };

class AppErrorBoundary extends Component<PropsWithChildren, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Wonder World app render error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'#FAF8F4',fontFamily:'system-ui,sans-serif',color:'#1F2421'}}>
          <section style={{maxWidth:520,width:'100%',background:'#fff',border:'1px solid #E5DFD3',borderRadius:20,padding:24,boxShadow:'0 12px 36px rgba(0,0,0,.06)'}}>
            <div style={{fontSize:13,fontWeight:700,letterSpacing:'.08em',color:'#0F6B5E'}}>WONDER WORLD · OLYMPIAD</div>
            <h1 style={{fontSize:25,margin:'12px 0 6px'}}>Something went wrong / कुछ समस्या हुई</h1>
            <p style={{lineHeight:1.6,color:'#4C534E'}}>The app could not finish loading. Please reload the page. Your saved practice progress is kept on this device.</p>
            <p lang="hi" style={{lineHeight:1.7,color:'#4C534E'}}>ऐप लोड नहीं हो पाया। कृपया पेज दोबारा खोलें। आपकी सेव की गई प्रैक्टिस इसी डिवाइस में सुरक्षित रहती है।</p>
            <button type="button" onClick={() => window.location.reload()} style={{marginTop:12,width:'100%',padding:'13px 18px',border:0,borderRadius:12,background:'#0F6B5E',color:'#fff',fontWeight:700,fontSize:16}}>Reload App / दोबारा खोलें</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  document.body.innerHTML = '<main style="padding:24px;font:16px system-ui">Wonder World could not find its app container. Please reload this page.</main>';
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </StrictMode>,
  );
}


if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/Olympiad-/sw.js', { scope: '/Olympiad-/' })
      .catch((error) => console.error('Wonder World service worker registration failed:', error));
  });
}
