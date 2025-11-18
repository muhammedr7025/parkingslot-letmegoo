'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase-client';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardHome() {
  const [stats, setStats] = useState({
    totalSlots: 0,
    activeSlots: 0,
    totalOccupied: 0,
    avgRating: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      if (!auth.currentUser) return;

      try {
        // Query parking slots for this user
        const slotsQuery = query(
          collection(db, 'parking_slots'),
          where('ownerId', '==', auth.currentUser.uid)
        );
        const slotsSnapshot = await getDocs(slotsQuery);

        let totalOccupied = 0;
        slotsSnapshot.forEach((doc) => {
          const slot = doc.data();
          if (slot.capacity) {
            totalOccupied += slot.capacity.car - (slot.availability?.car || 0);
          }
        });

        setStats({
          totalSlots: slotsSnapshot.size,
          activeSlots: Math.max(0, slotsSnapshot.size - 0),
          totalOccupied,
          avgRating: 4.8,
        });

        // Mock recent activity
        setRecentActivity([
          {
            id: 1,
            type: 'booking',
            message: 'New booking from John D.',
            time: '2 hours ago',
          },
          {
            id: 2,
            type: 'review',
            message: 'You received a 5-star review',
            time: '5 hours ago',
          },
          {
            id: 3,
            type: 'payment',
            message: 'Payment received: $45.00',
            time: '1 day ago',
          },
        ]);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted">Welcome back! Here's your parking business overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted mb-1">Total Slots</p>
              <p className="text-3xl font-bold">{stats.totalSlots}</p>
            </div>
            <div className="text-4xl">📍</div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted mb-1">Active Slots</p>
              <p className="text-3xl font-bold">{stats.activeSlots}</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted mb-1">Currently Occupied</p>
              <p className="text-3xl font-bold">{stats.totalOccupied}</p>
            </div>
            <div className="text-4xl">🚗</div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted mb-1">Avg. Rating</p>
              <p className="text-3xl font-bold">{stats.avgRating}</p>
            </div>
            <div className="text-4xl">⭐</div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/dashboard/slots/create" className="block">
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  Create New Slot
                </Button>
              </Link>
              <Link href="/dashboard/slots" className="block">
                <Button variant="outline" className="w-full">
                  View All Slots
                </Button>
              </Link>
              <Link href="/" className="block">
                <Button variant="outline" className="w-full">
                  Browse Parking
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between py-3 border-b border-border last:border-0"
                  >
                    <div>
                      <p className="font-medium">{activity.message}</p>
                      <p className="text-sm text-muted">{activity.time}</p>
                    </div>
                    <div className="text-xl">
                      {activity.type === 'booking' && '📅'}
                      {activity.type === 'review' && '⭐'}
                      {activity.type === 'payment' && '💰'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted text-center py-8">No recent activity yet</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
