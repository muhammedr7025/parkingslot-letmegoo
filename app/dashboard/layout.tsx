'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase-client';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/auth/login');
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`w-64 border-r border-border bg-card flex flex-col ${
          sidebarOpen ? 'block' : 'hidden'
        } md:block`}
      >
        <div className="p-6 border-b border-border">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold">P</span>
            </div>
            <span className="font-bold text-lg">Let Me Go</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          <Link href="/dashboard">
            <div className="px-4 py-2 rounded-lg hover:bg-muted transition font-medium text-foreground">
              Dashboard
            </div>
          </Link>
          <Link href="/dashboard/slots">
            <div className="px-4 py-2 rounded-lg hover:bg-muted transition text-foreground">
              My Parking Slots
            </div>
          </Link>
          <Link href="/dashboard/slots/create">
            <div className="px-4 py-2 rounded-lg hover:bg-muted transition text-foreground">
              List New Slot
            </div>
          </Link>
          <Link href="/">
            <div className="px-4 py-2 rounded-lg hover:bg-muted transition text-foreground">
              Browse Parking
            </div>
          </Link>
        </nav>

        <div className="p-4 border-t border-border space-y-3">
          <div className="px-4 py-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted mb-1">Logged in as</p>
            <p className="font-medium truncate">{user?.email}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full"
          >
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden border-b border-border px-4 py-3 flex items-center justify-between bg-card">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-2xl"
          >
            ☰
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">P</span>
            </div>
          </Link>
          <div className="w-6"></div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
