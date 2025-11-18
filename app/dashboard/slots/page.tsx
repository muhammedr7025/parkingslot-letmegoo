'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase-client';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ParkingSlot {
  id: string;
  name: string;
  location: string;
  capacity: {
    car: number;
    bike: number;
    truck: number;
  };
  pricing_model: string;
  pricing: {
    base?: number;
    incremental?: number;
  };
  isActive: boolean;
}

export default function MyParkingSlotsPage() {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadSlots();
  }, []);

  const loadSlots = async () => {
    if (!auth.currentUser) return;

    try {
      const slotsQuery = query(
        collection(db, 'parking_slots'),
        where('ownerId', '==', auth.currentUser.uid)
      );
      const snapshot = await getDocs(slotsQuery);

      const loadedSlots = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as ParkingSlot));

      setSlots(loadedSlots);
    } catch (err) {
      console.error('Failed to load slots:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (slotId: string) => {
    try {
      await deleteDoc(doc(db, 'parking_slots', slotId));
      setSlots(slots.filter((s) => s.id !== slotId));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete slot:', err);
    }
  };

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
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Parking Slots</h1>
          <p className="text-muted">Manage and monitor your listed parking spaces</p>
        </div>
        <Link href="/dashboard/slots/create">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Create New Slot
          </Button>
        </Link>
      </div>

      {slots.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-6xl mb-4">📍</div>
          <h2 className="text-2xl font-bold mb-2">No parking slots yet</h2>
          <p className="text-muted mb-6">Start earning by creating your first parking slot listing</p>
          <Link href="/dashboard/slots/create">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Create Your First Slot
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slots.map((slot) => (
            <Card key={slot.id} className="overflow-hidden hover:shadow-lg transition">
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center relative">
                <div className="text-center">
                  <div className="text-4xl mb-2">🅿️</div>
                  <p className="text-sm text-muted">{slot.name}</p>
                </div>
                <div className="absolute top-2 right-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      slot.isActive
                        ? 'bg-success text-success-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {slot.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-lg mb-1">{slot.name}</h3>
                <p className="text-sm text-muted mb-4">{slot.location}</p>

                <div className="mb-4 text-sm space-y-1">
                  <p>
                    <span className="text-muted">Capacity:</span>{' '}
                    <span className="font-medium">
                      {slot.capacity.car} cars, {slot.capacity.bike} bikes
                    </span>
                  </p>
                  <p>
                    <span className="text-muted">Rate:</span>{' '}
                    <span className="font-medium capitalize">{slot.pricing_model}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <Link href={`/dashboard/slots/${slot.id}/edit`} className="flex-1">
                    <Button variant="outline" className="w-full text-sm">
                      Edit
                    </Button>
                  </Link>
                  <Button variant="outline" className="flex-1 text-sm">
                    View
                  </Button>
                  <button
                    onClick={() => setDeleteConfirm(slot.id)}
                    className="flex-1 px-3 py-2 text-sm font-medium text-destructive border border-destructive rounded-lg hover:bg-destructive/5 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Delete Confirmation */}
              {deleteConfirm === slot.id && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                  <Card className="p-6 max-w-sm">
                    <p className="font-semibold mb-4">Delete this parking slot?</p>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setDeleteConfirm(null)}
                      >
                        Cancel
                      </Button>
                      <button
                        onClick={() => handleDelete(slot.id)}
                        className="flex-1 px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </Card>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
