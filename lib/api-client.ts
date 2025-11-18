// Parking API client
export async function fetchNearby({
  latitude,
  longitude,
  radius_km = 5,
  limit = 20,
}: {
  latitude: number;
  longitude: number;
  radius_km?: number;
  limit?: number;
}) {
  const url = `https://api.letmegoo.com/api/parking/public/nearby?latitude=${latitude}&longitude=${longitude}&radius_km=${radius_km}&limit=${limit}`;
  const res = await fetch(url, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Failed to load nearby parkings');
  return res.json();
}
