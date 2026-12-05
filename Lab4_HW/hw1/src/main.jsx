import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import PhotoGallery from './pages/PhotoGallery.jsx';
import PhotoGalleryLayout from './components/PhotoGalleryLayout.jsx';
import './styles/global.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <PhotoGalleryLayout />,
    children: [{ index: true, element: <PhotoGallery /> }],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
