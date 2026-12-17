import axios from 'axios';

interface GoogleGeocodeResponse {
  results: Array<{
    geometry: { location: { lat: number; lng: number } };
  }>;
  status: string;
}

// [DEMO TEMPORAL] Coordenadas locales aproximadas para pruebas sin Google Geocoding.
const demoCoordinates = (address: string) => {
  const normalizedAddress = address.toLowerCase();
  if (normalizedAddress.includes("funes")) return { latitude: -32.9157, longitude: -60.8133 };
  if (normalizedAddress.includes("santa fe")) return { latitude: -31.6333, longitude: -60.7 };
  if (normalizedAddress.includes("paraná") || normalizedAddress.includes("parana")) {
    return { latitude: -31.7413, longitude: -60.5115 };
  }
  return { latitude: -32.9468, longitude: -60.6393 };
};

export async function geocodeGoogle(adress: string): Promise<{ latitude: number, longitude: number } | null> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (process.env.DEMO_MODE === 'true' || !apiKey) return demoCoordinates(adress);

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
    if (process.env.DEMO_MODE === 'true') return demoCoordinates(adress);
    return null;
  }
}