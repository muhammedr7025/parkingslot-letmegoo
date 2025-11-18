'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { fetchNearby } from '@/lib/api-client';

interface ParkingFinderProps {
  user: any;
}

interface ParkingSlot {
  id: string;
  name: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  capacity: {
    car: number;
    bike: number;
    truck: number;
  };
  availability: {
    car: number;
    bike: number;
    truck: number;
  };
  pricing_model: string;
  pricing_config?: any;
  occupancy_percentage: number;
}

export default function ParkingFinder({ user }: ParkingFinderProps) {
  const router = useRouter();
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState('');
  const [parkings, setParkings] = useState<ParkingSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedParking, setSelectedParking] = useState<ParkingSlot | null>(null);
  
  const [filters, setFilters] = useState({
    radius: 5,
    limit: 20,
    vehicleType: 'car',
    sortBy: 'distance',
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationError('');
        },
        (error) => {
          setLocationError('Unable to get your location. Please enable location services.');
          console.error('Geolocation error:', error);
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  }, []);

  const handleListParking = () => {
    if (!user) {
      router.push('/auth/login');
    } else {
      router.push('/dashboard/slots/create');
    }
  };

  const handleSearch = useCallback(async () => {
    if (!userLocation) {
      setLocationError('Please enable location access to search for parking.');
      return;
    }

    setLoading(true);
    setLocationError('');
    try {
      const data = await fetchNearby({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        radius_km: filters.radius,
        limit: filters.limit,
      });

      const parkingData = Array.isArray(data) ? data : (data.parking_slots || []);
      setParkings(parkingData);
      
      if (!parkingData || parkingData.length === 0) {
        setLocationError('No parking spaces found in your area. Try increasing the radius.');
      }
    } catch (err) {
      console.error('[v0] Search failed:', err);
      setLocationError('Failed to search for parking. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userLocation, filters]);

  useEffect(() => {
    if (userLocation && parkings.length === 0 && !loading) {
      handleSearch();
    }
  }, [userLocation]);

  const handleDirections = (parking: ParkingSlot) => {
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${parking.latitude},${parking.longitude}`;
    window.open(mapsUrl, '_blank');
  };

  const getPricingLabel = (parking: ParkingSlot) => {
    if (parking.pricing_model === 'free') return 'Free';
    
    if (parking.pricing_model === 'hourly' && parking.pricing_config) {
      const carPricing = parking.pricing_config.car;
      if (carPricing) {
        return `₹${carPricing.base}/${carPricing.base_hours}hrs`;
      }
    }
    if (parking.pricing_model === 'flat' && parking.pricing_config) {
      const carPricing = parking.pricing_config.car;
      if (carPricing) return `₹${carPricing.base}`;
    }
    return 'Call for price';
  };

  const getAvailabilityPercentage = (parking: ParkingSlot) => {
    const vehicleType = filters.vehicleType as keyof typeof parking.availability;
    const available = parking.availability[vehicleType] || 0;
    const capacity = parking.capacity[vehicleType] || 1;
    return Math.round((available / capacity) * 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-balance text-foreground">
              Find Parking Near You
            </h1>
            <p className="text-xl text-muted mb-8">
              Real-time parking availability in your area
            </p>
            <Button
              onClick={handleListParking}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 text-lg"
            >
              List Your Space
            </Button>
          </div>

          {/* Location & Filter Section */}
          <div className="bg-card border border-border rounded-xl p-6 max-w-4xl mx-auto">
            {locationError && (
              <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                {locationError}
              </div>
            )}

            {userLocation && (
              <div className="mb-4 p-3 bg-success/10 border border-success/20 rounded-lg text-success text-sm">
                Location detected: {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <select
                value={filters.radius}
                onChange={(e) => setFilters({ ...filters, radius: Number(e.target.value) })}
                className="px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value={1}>1 km radius</option>
                <option value={2}>2 km radius</option>
                <option value={5}>5 km radius</option>
                <option value={10}>10 km radius</option>
              </select>

              <select
                value={filters.vehicleType}
                onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value })}
                className="px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="car">Cars</option>
                <option value="bike">Bikes</option>
                <option value="truck">Trucks</option>
              </select>

              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                className="px-4 py-2 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="distance">Sort by Distance</option>
                <option value="price">Sort by Price</option>
                <option value="availability">Sort by Availability</option>
              </select>

              <Button
                onClick={handleSearch}
                disabled={loading || !userLocation}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-6"
              >
                {loading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Parking List */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {parkings.length > 0 ? `${parkings.length} Parking Spaces` : 'No Results'}
              </h2>
            </div>

            <div className="space-y-4">
              {parkings.length > 0 ? (
                parkings.map((parking) => {
                  const availabilityPercent = getAvailabilityPercentage(parking);
                  return (
                    <Card
                      key={parking.id}
                      className="overflow-hidden hover:shadow-md transition cursor-pointer border border-border"
                      onClick={() => setSelectedParking(parking)}
                    >
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-foreground">{parking.name}</h3>
                            <p className="text-sm text-muted mt-1">{parking.location}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">{getPricingLabel(parking)}</p>
                            <p className="text-xs text-muted capitalize">{parking.pricing_model}</p>
                          </div>
                        </div>

                        <p className="text-sm text-muted mb-4 line-clamp-2">{parking.description}</p>

                        <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-border">
                          <div>
                            <p className="text-xs text-muted mb-1">Distance</p>
                            <p className="font-semibold">{parking.distance_km.toFixed(1)} km</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted mb-1">Available</p>
                            <p className="font-semibold">{availabilityPercent}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted mb-1">Occupancy</p>
                            <div className="w-full bg-input rounded-full h-1.5">
                              <div
                                className="bg-primary rounded-full h-1.5 transition-all"
                                style={{ width: `${parking.occupancy_percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedParking(parking);
                            }}
                          >
                            Details
                          </Button>
                          <Button
                            size="sm"
                            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDirections(parking);
                            }}
                          >
                            Directions
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })
              ) : (
                <Card className="p-12 text-center border border-border">
                  <p className="text-muted mb-4">No parking spaces found</p>
                  <p className="text-sm text-muted">
                    {userLocation ? 'Try adjusting your filters or increasing the radius.' : 'Enable location access to find parking nearby.'}
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Details Sidebar */}
          {selectedParking && (
            <Card className="lg:sticky lg:top-24 h-fit overflow-hidden border border-border">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold">{selectedParking.name}</h2>
                    <p className="text-sm text-muted mt-1">{selectedParking.location}</p>
                  </div>
                  <button
                    onClick={() => setSelectedParking(null)}
                    className="text-2xl text-muted hover:text-foreground transition"
                  >
                    ×
                  </button>
                </div>

                <p className="text-muted text-sm mb-6">{selectedParking.description}</p>

                <div className="space-y-4 mb-6">
                  <div className="border-b border-border pb-4">
                    <p className="text-xs text-muted mb-3 uppercase tracking-wide font-semibold">Available Spaces</p>
                    <div className="space-y-2">
                      {(['car', 'bike', 'truck'] as const).map((type) => (
                        <div key={type}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm capitalize">{type}s</span>
                            <span className="font-bold">{selectedParking.availability[type]}/{selectedParking.capacity[type]}</span>
                          </div>
                          <div className="w-full bg-input rounded-full h-2">
                            <div
                              className="bg-primary rounded-full h-2 transition-all"
                              style={{
                                width: `${(selectedParking.availability[type] / selectedParking.capacity[type]) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-b border-border pb-4">
                    <p className="text-xs text-muted mb-2 uppercase tracking-wide font-semibold">Pricing</p>
                    <p className="text-3xl font-bold text-primary mb-1">{getPricingLabel(selectedParking)}</p>
                    <p className="text-sm text-muted capitalize">{selectedParking.pricing_model} rate</p>
                  </div>

                  <div className="pb-4">
                    <p className="text-xs text-muted mb-2 uppercase tracking-wide font-semibold">Distance</p>
                    <p className="text-lg font-bold">{selectedParking.distance_km.toFixed(1)} km</p>
                  </div>
                </div>

                <Button
                  onClick={() => handleDirections(selectedParking)}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mb-2"
                >
                  Get Directions
                </Button>
                <Button variant="outline" className="w-full">
                  Reserve Now
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
