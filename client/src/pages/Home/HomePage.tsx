// src/pages/HomePage.tsx

import { Navigate } from 'react-router-dom';

function HomePage(): JSX.Element {
  const shouldRedirect = true;

  return <>From Home page{shouldRedirect && <Navigate to="/schedule" />}</>;
}

export default HomePage;
