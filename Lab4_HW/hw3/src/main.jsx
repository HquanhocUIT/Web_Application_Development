import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import FairPlayAppealPortal from './FairPlayAppealPortal.jsx';
import './styles.css';

function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">FAIRPLAY TRIBUNAL</p>
      <h1>Dossier not found</h1>
      <p>Choose one of the illustrative dossiers to continue.</p>
      <a className="button-link" href="/dossier/Himass">View demo dossier</a>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dossier/Himass" replace />} />
        <Route path="/dossier/:playerID" element={<FairPlayAppealPortal />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
