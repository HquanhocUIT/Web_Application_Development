import React from 'react';
import ReactDOM from 'react-dom/client';
import { flushSync } from 'react-dom';
import { BrowserRouter, Route, Routes } from 'react-router';
import PhotoGallery from './pages/PhotoGallery.jsx';
import PhotoGalleryLayout from './components/PhotoGalleryLayout.jsx';
import './styles/global.css';

const root = ReactDOM.createRoot(document.getElementById('root'));

flushSync(() => {
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <Routes>
          <Route element={<PhotoGalleryLayout />}>
            <Route index element={<PhotoGallery />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </React.StrictMode>,
  );
});
