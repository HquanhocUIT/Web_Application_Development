import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import SwipeDeck from './components/SwipeDeck.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SwipeDeck />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
