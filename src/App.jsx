/**
 * Application root.
 *
 * Provider order is a dependency chain, not a preference:
 *   `QueryClientProvider` must wrap `AuthProvider` (session restoration and the
 *   forced-logout listener both touch the cache), and both must sit inside
 *   `BrowserRouter` so `ScrollToTop` and `ProtectedRoute` can read the location.
 *
 * The skip link is the first focusable element on every page and targets
 * `#main`, which both layouts render.
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { AppRoutes } from "./routes/AppRoutes";

/**
 * 401/403/404/429 are deterministic answers — retrying them only wastes a
 * request. Everything else gets one retry, which covers a dropped connection.
 */
function shouldRetry(failureCount, error) {
  const status = error?.response?.status;
  if ([401, 403, 404, 429].includes(status)) return false;
  return failureCount < 1;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      refetchOnWindowFocus: false,
      staleTime: 30 * 1000,
    },
    mutations: { retry: false },
  },
});

export function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <a className="skip-link" href="#main">
              Skip to content
            </a>
            <AppRoutes />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
}

export default App;
