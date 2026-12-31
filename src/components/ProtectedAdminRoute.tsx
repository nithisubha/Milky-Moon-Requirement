import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

const ADMIN_UID = import.meta.env.VITE_ADMIN_UID;

export const ProtectedAdminRoute: React.FC<ProtectedAdminRouteProps> = ({
  children,
}) => {
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthorized'>(
    'loading'
  );

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (session?.user && ADMIN_UID && session.user.id === ADMIN_UID) {
        setStatus('authorized');
      } else {
        setStatus('unauthorized');
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;

      if (session?.user && ADMIN_UID && session.user.id === ADMIN_UID) {
        setStatus('authorized');
      } else {
        setStatus('unauthorized');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EAF2FF]/40">
        <div className="flex flex-col items-center gap-3 text-[#1746A2]">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm font-medium text-[#152747]/70">
            Verifying admin session...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'unauthorized') {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};
