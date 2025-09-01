'use client';

import { useSession } from '../contexts/SessionContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import LoadingPage from './LoadingPage';

interface AuthWrapperProps {
  children: React.ReactNode;
}

export default function AuthWrapper({ children }: AuthWrapperProps) {
  const { isAuthenticated, isLoading } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  
  // Pages that don't require authentication
  const publicPages = ['/', '/privacy', '/terms', '/about', '/contact'];
  
  // Pages that require authentication
  const protectedPages = ['/dashboard', '/properties', '/sites', '/bookings'];
  
  // Check if current page is protected
  const isProtectedPage = protectedPages.some(page => 
    pathname === page || pathname.startsWith(`${page}/`)
  );
  
  // Check if current page is public
  const isPublicPage = publicPages.includes(pathname);

  useEffect(() => {
    // Only hide loading page after authentication check is complete
    if (!isLoading) {
      // Small delay to ensure smooth transitions
      const timer = setTimeout(() => {
        setIsInitialLoading(false);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  useEffect(() => {
    // Only execute after authentication check is complete
    if (!isLoading) {
      // If user is authenticated and on home page, redirect to dashboard
      if (isAuthenticated && pathname === '/') {
        router.replace('/dashboard');
      }
      // If user is not authenticated and tries to access protected page, redirect to home
      else if (!isAuthenticated && isProtectedPage) {
        router.replace('/');
      }
    }
  }, [isAuthenticated, isLoading, pathname, router, isProtectedPage]);

  // Show loading page while checking authentication or during redirects
  if (isInitialLoading) {
    return <LoadingPage message="Loading application..." />;
  }

  // Show loading page if user is authenticated on home page (will be redirected)
  if (isAuthenticated && pathname === '/') {
    return <LoadingPage message="Redirecting to dashboard..." />;
  }

  // Show loading page if user is not authenticated but tries to access protected pages
  if (!isAuthenticated && isProtectedPage) {
    return <LoadingPage message="Authentication required..." />;
  }

  // Otherwise, render the children
  return <>{children}</>;
}
