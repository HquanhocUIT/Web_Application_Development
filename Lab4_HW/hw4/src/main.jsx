import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import SituationshipAnalyzer from './SituationshipAnalyzer.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SituationshipAnalyzer />} />
        <Route path="*" element={<SituationshipAnalyzer />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
