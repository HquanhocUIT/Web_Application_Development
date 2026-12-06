import React from 'react';
import { createRoot } from 'react-dom/client';
import { ChatProvider } from './state/ChatContext.jsx';
import { AuthProvider } from './state/AuthContext.jsx';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ChatProvider>
        <App />
      </ChatProvider>
    </AuthProvider>
  </React.StrictMode>,
);
