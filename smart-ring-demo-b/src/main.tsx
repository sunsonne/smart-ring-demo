// 入口 — 先启动 MSW 再渲染 React
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

async function bootstrap() {
  if (import.meta.env.VITE_USE_MSW === 'true') {
    const { startMockWorker } = await import('./mocks/browser');
    await startMockWorker();
    // eslint-disable-next-line no-console
    console.log('[MSW] Mock Service Worker 已启动 — 所有 /api/b/* 请求由浏览器内拦截');
  }
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

bootstrap();
