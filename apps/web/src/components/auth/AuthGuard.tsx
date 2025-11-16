/**
 * Auth Guard - Validates token on app load
 */
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { apiClient } from '@/services/api';

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    // If user is logged in, validate token by making a test API call
    if (isAuthenticated) {
      const validateToken = async () => {
        try {
          // Try to call a protected endpoint to validate token
          await apiClient.get('/health/db');
        } catch (error) {
          console.error('[AuthGuard] Token validation failed, logging out...');
          // Token is invalid or expired, logout
          logout();
        }
      };
      validateToken();
    }
  }, [isAuthenticated, logout]);

  return <>{children}</>;
};

