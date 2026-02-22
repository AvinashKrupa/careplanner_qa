import { createRoot } from 'react-dom/client';

import App from './App.tsx';
import { ErrorBoundary } from '@sentry/react';
import { initSentry } from './sentry.ts';
import { VITE_APP_SENTRY_DSN, VITE_REACT_APP_ENVIRONMENT } from './config.ts';
import React from 'react';
import Layout from './Layout/Layout.js';
import { LayoutProvider } from './pages/Calendar/contextProvider/LayoutProvider.js';
import { BrowserRouter } from 'react-router-dom';
import { TooltipProvider } from './components/ui/tooltip.js';
import { ToastContainer } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';
import 'react-toastify/dist/ReactToastify.css';
import { fetchUserDetails } from '@/pages/Calendar/services/userService.js';

if (VITE_REACT_APP_ENVIRONMENT === 'qa') {
  initSentry(VITE_REACT_APP_ENVIRONMENT, VITE_APP_SENTRY_DSN);
}

// Extract token from URL only once
const urlParams = new URLSearchParams(window.location.search);
const tokenFromUrl = urlParams.get('token');

// Initialize app after fetching user details
(async () => {
  // Persist token in sessionStorage
  if (tokenFromUrl) {
    sessionStorage.setItem('authToken', tokenFromUrl);
    const decoded: any = jwtDecode(tokenFromUrl);

    const organizationId = decoded.OrganizationId;
    const fullName =
      `${decoded.FirstName ?? ''} ${decoded.LastName ?? ''}`.trim();

    if (organizationId) {
      sessionStorage.setItem('organizationId', organizationId);
    }
    if (fullName) {
      sessionStorage.setItem('userName', fullName);
    }

    // Fetch user details from API to get staffId
    try {
      const userDetails = await fetchUserDetails();
      if (userDetails?.staffId) {
        // Store staffId as userId (replacing decoded userId)
        sessionStorage.setItem('userId', userDetails.staffId);

        sessionStorage.setItem(
          'loggedInStaffDetails',
          JSON.stringify({
            staffId: userDetails.staffId,
            staffName: userDetails.staffName || fullName,
            aliasName:
              userDetails.aliasName || userDetails.staffName || fullName,
          }),
        );
      }
    } catch (error) {
      console.error('Failed to fetch user details:', error);
    }

    // Remove token from URL after storing
    urlParams.delete('token');
    const cleanUrl =
      window.location.pathname +
      (urlParams.toString() ? '?' + urlParams.toString() : '');
    window.history.replaceState({}, '', cleanUrl);
  }

  createRoot(document.getElementById('root')!).render(
    <ErrorBoundary
      fallback={<p>An unexpected error occurred. Please try again later.</p>}
    >
      <React.StrictMode>
        <BrowserRouter>
          <LayoutProvider>
            <TooltipProvider>
              <App token={tokenFromUrl || ''} />
            </TooltipProvider>
          </LayoutProvider>
        </BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar={false}
          closeOnClick={true}
          pauseOnHover={true}
          draggable={true}
          progress={undefined}
        />
      </React.StrictMode>
    </ErrorBoundary>,
  );
})();
