'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { auth, db } from '@/lib/firebase-client';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function EditParkingSlotPage() {
  const router = useRouter();
  const params = useParams();
  const slotId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    latitude: 0,
    longitude: 0,
    capacity: {
      car: 1,
      bike: 0,
      truck: 0,
    },
    pricing_model: 'hourly',
    pricing: {
      base: 5,
      incremental: 2,
    },
    visibility: 'public',
    isActive: true,
  });

  useEffect(() => {
    const loadSlot = async () => {
      try {
        const docRef = doc(db, 'parking_slots', slotId);
        const snapshot = await getDoc(docRef);

        if (snapshot.exists()) {
          const data = snapshot.data();
          setFormData({
            name: data.name || '',
            description: data.description || '',
            location: data.location || '',
            latitude: data.latitude || 0,
            longitude: data.longitude || 0,
            capacity: data.capacity || { car: 1, bike: 0, truck: 0 },
            pricing_model: data.pricing_model || 'hourly',
            pricing: data.pricing || { base: 5, incremental: 2 },
            visibility: data.visibility || 'public',
            isActive: data.isActive !== undefined ? data.isActive : true,
          });
        } else {
          setError('Parking slot not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load parking slot');
      } finally {
        setLoading(false);
      }
    };

    loadSlot();
  }, [slotId]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as any;
    if (name.startsWith('capacity_')) {
      const capType = name.replace('capacity_', '');
      setFormData((prev) => ({
        ...prev,
        capacity: {
          ...prev.capacity,
          [capType]: parseInt(value) || 0,
        },
      }));
    } else if (name.startsWith('pricing_')) {
      const pricingType = name.replace('pricing_', '');
      setFormData((prev) => ({
        ...prev,
        pricing: {
          ...prev.pricing,
          [pricingType]: parseFloat(value) || 0,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as any).checked : value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const docRef = doc(db, 'parking_slots', slotId);
      await updateDoc(docRef, formData);
      router.push('/dashboard/slots');
    } catch (err: any) {
      setError(err.message || 'Failed to update parking slot');
    } finally {
      setSaving(false);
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
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Edit Parking Slot</h1>
        <p className="text-muted">Update your parking space information</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Status Toggle */}
          <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
            <div>
              <p className="font-medium">Parking Slot Status</p>
              <p className="text-sm text-muted">Make this space available for booking</p>
            </div>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleInputChange}
                className="w-5 h-5 accent-primary"
              />
              <span className="ml-2 text-sm font-medium">{formData.isActive ? 'Active' : 'Inactive'}</span>
            </label>
          </div>

          {/* ... rest of form same as create page ... */}
          <div>
            <h2 className="text-lg font-bold mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Parking Space Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Latitude</label>
                  <input
                    type="number"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleInputChange}
                    step="0.0001"
                    className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Longitude</label>
                  <input
                    type="number"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleInputChange}
                    step="0.0001"
                    className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold mb-4">Capacity</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Cars</label>
                <input
                  type="number"
                  name="capacity_car"
                  value={formData.capacity.car}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Bikes</label>
                <input
                  type="number"
                  name="capacity_bike"
                  value={formData.capacity.bike}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Trucks</label>
                <input
                  type="number"
                  name="capacity_truck"
                  value={formData.capacity.truck}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold mb-4">Pricing</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Pricing Model</label>
                <select
                  name="pricing_model"
                  value={formData.pricing_model}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="free">Free</option>
                  <option value="hourly">Hourly</option>
                  <option value="flat">Flat Rate</option>
                </select>
              </div>

              {formData.pricing_model !== 'free' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Base Price {formData.pricing_model === 'hourly' ? '(per hour)' : ''}
                    </label>
                    <input
                      type="number"
                      name="pricing_base"
                      value={formData.pricing.base}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {formData.pricing_model === 'hourly' && (
                    <div>
                      <label className="block text-sm font-medium mb-2">Incremental Price</label>
                      <input
                        type="number"
                        name="pricing_incremental"
                        value={formData.pricing.incremental}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-border">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
