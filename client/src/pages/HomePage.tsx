// src/pages/HomePage.tsx
// import React from 'react';
import { Navigate } from 'react-router-dom';

function HomePage() {
  const shouldRedirect = true;

  return (
    <>
      {shouldRedirect && <Navigate to="/schedule" />}
    </>
  );
}

export default HomePage;