'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase-client';
import { collection, addDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function CreateParkingSlotPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name.startsWith('capacity_')) {
      const type = name.replace('capacity_', '');
      setFormData((prev) => ({
        ...prev,
        capacity: {
          ...prev.capacity,
          [type]: parseInt(value) || 0,
        },
      }));
    } else if (name.startsWith('pricing_')) {
      const type = name.replace('pricing_', '');
      setFormData((prev) => ({
        ...prev,
        pricing: {
          ...prev.pricing,
          [type]: parseFloat(value) || 0,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.location) {
      setError('Name and location are required');
      setLoading(false);
      return;
    }

    try {
      const slotData = {
        ...formData,
        ownerId: auth.currentUser?.uid,
        createdAt: new Date().toISOString(),
        isActive: true,
        availability: {
          car: formData.capacity.car,
          bike: formData.capacity.bike,
          truck: formData.capacity.truck,
        },
        occupancy_percentage: 0,
      };

      const docRef = await addDoc(collection(db, 'parking_slots'), slotData);
      router.push(`/dashboard/slots/${docRef.id}/edit`);
    } catch (err: any) {
      setError(err.message || 'Failed to create parking slot');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Create Parking Slot</h1>
        <p className="text-muted">List your parking space to start earning money</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Basic Info */}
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
                  placeholder="e.g., Downtown Premium Lot"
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
                  placeholder="Describe your parking space (covered, secure, near metro, etc.)"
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
                  placeholder="e.g., 123 Main St, New York, NY"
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
                    placeholder="40.7128"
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
                    placeholder="-74.0060"
                    className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Capacity */}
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

          {/* Pricing */}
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
                      <label className="block text-sm font-medium mb-2">Incremental Price (per additional hour)</label>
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

          {/* Visibility */}
          <div>
            <h2 className="text-lg font-bold mb-4">Visibility</h2>
            <select
              name="visibility"
              value={formData.visibility}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="public">Public - Visible to all users</option>
              <option value="private">Private - Only accessible via link</option>
            </select>
          </div>

          {/* Submit */}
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
              disabled={loading}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? 'Creating...' : 'Create Parking Slot'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
