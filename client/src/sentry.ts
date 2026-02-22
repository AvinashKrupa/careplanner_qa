import * as Sentry from '@sentry/react';

export function initSentry(environment: string, sentryDSN: string): void {
  Sentry.init({
    dsn: sentryDSN, // Use environment variable for DSN
    tracesSampleRate: 1.0, // Adjust this in production (e.g., 0.2)
    release: `schedular2.0@1.0.0`, // Optional: Add app name/version
    environment: environment,
    integrations: [
      Sentry.captureConsoleIntegration({
        levels: ['error', 'warn', 'info'], // Capture console errors and warnings
      }),
      Sentry.breadcrumbsIntegration({
        console: true, // Log console errors as breadcrumbs
        dom: true, // Log DOM events like clicks
        fetch: true, // Log fetch calls
        xhr: true, // Log XMLHttpRequests
      }),
      Sentry.browserTracingIntegration(),
      Sentry.browserSessionIntegration(),
      //  Sentry.dedupeIntegration(),
    ],
    debug: false, // Set to true in non-production environments
  });
}

// Set user session data
export function setUserSession(user: { id: string; name: string }): void {
  Sentry.setUser({
    id: user.id,
    username: user.name,
  });
}

// Clear user session data
export function clearUserSession(): void {
  Sentry.setUser(null); // Clears the user context
}
