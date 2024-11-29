/**
 * The road network: 18 Indian cities, approximate road distances in km between
 * neighbouring cities (every road listed in both directions), and each city's
 * coordinates for the map.
 */
export interface CityData {
  name: string;
  lat: number;
  lng: number;
  neighbors: { name: string; distance: number }[];
}

export const CITIES: CityData[] = [
  { name: 'Chandigarh', lat: 30.7333, lng: 76.7794, neighbors: [
    { name: 'Delhi', distance: 243 }, { name: 'Jaipur', distance: 530 }, { name: 'Lucknow', distance: 680 }] },
  { name: 'Delhi', lat: 28.6139, lng: 77.209, neighbors: [
    { name: 'Chandigarh', distance: 243 }, { name: 'Jaipur', distance: 280 }, { name: 'Lucknow', distance: 555 },
    { name: 'Mumbai', distance: 1420 }, { name: 'Bhopal', distance: 780 }] },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777, neighbors: [
    { name: 'Delhi', distance: 1420 }, { name: 'Ahmedabad', distance: 530 }, { name: 'Pune', distance: 150 },
    { name: 'Bangalore', distance: 984 }, { name: 'Bhopal', distance: 775 }, { name: 'Goa', distance: 590 }] },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946, neighbors: [
    { name: 'Mumbai', distance: 984 }, { name: 'Hyderabad', distance: 570 }, { name: 'Chennai', distance: 345 },
    { name: 'Ahmedabad', distance: 1490 }, { name: 'Goa', distance: 560 }, { name: 'Kochi', distance: 550 },
    { name: 'Kanyakumari', distance: 690 }] },
  { name: 'Jaipur', lat: 26.9124, lng: 75.7873, neighbors: [
    { name: 'Delhi', distance: 280 }, { name: 'Chandigarh', distance: 530 }, { name: 'Ahmedabad', distance: 660 },
    { name: 'Bhopal', distance: 600 }] },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714, neighbors: [
    { name: 'Jaipur', distance: 660 }, { name: 'Surat', distance: 265 }, { name: 'Mumbai', distance: 530 },
    { name: 'Bangalore', distance: 1490 }] },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867, neighbors: [
    { name: 'Bangalore', distance: 570 }, { name: 'Varanasi', distance: 1189 }, { name: 'Pune', distance: 560 }] },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707, neighbors: [
    { name: 'Bangalore', distance: 345 }, { name: 'Varanasi', distance: 1886 }, { name: 'Kolkata', distance: 1670 },
    { name: 'Kanyakumari', distance: 705 }, { name: 'Kochi', distance: 690 }] },
  { name: 'Pune', lat: 18.5204, lng: 73.8567, neighbors: [
    { name: 'Mumbai', distance: 150 }, { name: 'Hyderabad', distance: 560 }, { name: 'Surat', distance: 412 },
    { name: 'Goa', distance: 450 }] },
  { name: 'Varanasi', lat: 25.3176, lng: 82.9739, neighbors: [
    { name: 'Chennai', distance: 1886 }, { name: 'Hyderabad', distance: 1189 }, { name: 'Lucknow', distance: 320 },
    { name: 'Kolkata', distance: 680 }, { name: 'Patna', distance: 250 }] },
  { name: 'Lucknow', lat: 26.8467, lng: 80.9462, neighbors: [
    { name: 'Delhi', distance: 555 }, { name: 'Chandigarh', distance: 680 }, { name: 'Varanasi', distance: 320 },
    { name: 'Patna', distance: 530 }] },
  { name: 'Surat', lat: 21.1702, lng: 72.8311, neighbors: [
    { name: 'Ahmedabad', distance: 265 }, { name: 'Pune', distance: 412 }] },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639, neighbors: [
    { name: 'Chennai', distance: 1670 }, { name: 'Varanasi', distance: 680 }, { name: 'Patna', distance: 580 }] },
  { name: 'Kanyakumari', lat: 8.0883, lng: 77.5385, neighbors: [
    { name: 'Bangalore', distance: 690 }, { name: 'Chennai', distance: 705 }, { name: 'Kochi', distance: 300 }] },
  { name: 'Kochi', lat: 9.9312, lng: 76.2673, neighbors: [
    { name: 'Bangalore', distance: 550 }, { name: 'Chennai', distance: 690 }, { name: 'Kanyakumari', distance: 300 }] },
  { name: 'Goa', lat: 15.2993, lng: 74.124, neighbors: [
    { name: 'Mumbai', distance: 590 }, { name: 'Pune', distance: 450 }, { name: 'Bangalore', distance: 560 }] },
  { name: 'Bhopal', lat: 23.2599, lng: 77.4126, neighbors: [
    { name: 'Delhi', distance: 780 }, { name: 'Jaipur', distance: 600 }, { name: 'Mumbai', distance: 775 }] },
  { name: 'Patna', lat: 25.5941, lng: 85.1376, neighbors: [
    { name: 'Varanasi', distance: 250 }, { name: 'Lucknow', distance: 530 }, { name: 'Kolkata', distance: 580 }] },
];
