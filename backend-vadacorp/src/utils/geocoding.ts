import axios from 'axios';

interface GoogleGeocodeResponse {
  results: Array<{
    geometry: { location: { lat: number; lng: number } };
  }>;
  status: string;
}

export async function geocodeGoogle(adress: string): Promise<{ latitude: number, longitude: number } | null> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(adress)}&key=${apiKey}`;
  try {
    const response = await axios.get<GoogleGeocodeResponse>(url);
    if (response.data.status === 'OK') {
      const location = response.data.results[0].geometry.location;
      return { latitude: location.lat, longitude: location.lng };
    }
    return null;
  } catch (error) {
    console.error('Error geocoding Google:', error);
    return null;
  }
}