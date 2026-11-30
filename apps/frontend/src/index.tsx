import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { redirectIriParameter } from './utils/lodview';

redirectIriParameter().then((redirecting) => {
  if (redirecting) return;
  const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement,
  );
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
