// frontend/src/data/nepalLocations.ts
// MediVault AI — Verified Nepal City & Hospital Coordinate Registry + Haversine Helper

export interface NepalHospitalHub {
  id: string;
  cityId: string;
  cityEn: string;
  cityNe: string;
  hospitalEn: string;
  hospitalNe: string;
  defaultGate: string;
  lat: number;
  lng: number;
}

export interface NepalCityHub {
  id: string;
  nameEn: string;
  nameNe: string;
  lat: number;
  lng: number;
}

export const NEPAL_CITIES: NepalCityHub[] = [
  { id: 'biratnagar', nameEn: 'Biratnagar', nameNe: 'विराटनगर', lat: 26.4565, lng: 87.2745 },
  { id: 'kathmandu', nameEn: 'Kathmandu', nameNe: 'काठमाडौं', lat: 27.7172, lng: 85.324 },
  { id: 'lalitpur', nameEn: 'Lalitpur', nameNe: 'ललितपुर', lat: 27.6644, lng: 85.3188 },
  { id: 'pokhara', nameEn: 'Pokhara', nameNe: 'पोखरा', lat: 28.2128, lng: 83.9983 },
  { id: 'dharan', nameEn: 'Dharan', nameNe: 'धरान', lat: 26.8144, lng: 87.2797 },
  { id: 'bharatpur', nameEn: 'Bharatpur (Chitwan)', nameNe: 'भरतपुर (चितवन)', lat: 27.6813, lng: 84.4305 },
  { id: 'butwal', nameEn: 'Butwal', nameNe: 'बुटवल', lat: 27.7006, lng: 83.4483 },
];

export const NEPAL_HOSPITAL_HUBS: NepalHospitalHub[] = [
  {
    id: 'koshi-biratnagar',
    cityId: 'biratnagar',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    hospitalEn: 'Koshi Hospital, Biratnagar',
    hospitalNe: 'कोशी अस्पताल, विराटनगर',
    defaultGate: 'Koshi Hospital Main OPD Gate',
    lat: 26.459,
    lng: 87.2852,
  },
  {
    id: 'nobel-biratnagar',
    cityId: 'biratnagar',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    hospitalEn: 'Nobel Medical College, Kanchanbari',
    hospitalNe: 'नोबेल मेडिकल कलेज, कञ्चनबारी',
    defaultGate: 'Nobel Main Reception Gate',
    lat: 26.49,
    lng: 87.2703,
  },
  {
    id: 'tuth-kathmandu',
    cityId: 'kathmandu',
    cityEn: 'Kathmandu',
    cityNe: 'काठमाडौं',
    hospitalEn: 'TUTH Teaching Hospital, Maharajgunj',
    hospitalNe: 'त्रि.वि. शिक्षण अस्पताल, महाराजगञ्ज',
    defaultGate: 'Main OPD Registration Gate',
    lat: 27.7379,
    lng: 85.3319,
  },
  {
    id: 'bir-kathmandu',
    cityId: 'kathmandu',
    cityEn: 'Kathmandu',
    cityNe: 'काठमाडौं',
    hospitalEn: 'Bir Hospital, Ratnapark',
    hospitalNe: 'वीर अस्पताल, रत्नपार्क',
    defaultGate: 'New Surgical Block Entrance',
    lat: 27.7056,
    lng: 85.3137,
  },
  {
    id: 'patan-lalitpur',
    cityId: 'lalitpur',
    cityEn: 'Lalitpur',
    cityNe: 'ललितपुर',
    hospitalEn: 'Patan Hospital, Lagankhel',
    hospitalNe: 'पाटन अस्पताल, लगनखेल',
    defaultGate: 'Main OPD Courtyard Gate',
    lat: 27.7115,
    lng: 85.2896,
  },
  {
    id: 'gandaki-pokhara',
    cityId: 'pokhara',
    cityEn: 'Pokhara',
    cityNe: 'पोखरा',
    hospitalEn: 'Western Regional (Gandaki) Hospital, Pokhara',
    hospitalNe: 'पश्चिमाञ्चल क्षेत्रीय अस्पताल, पोखरा',
    defaultGate: 'OPD Ticket Gate',
    lat: 28.2128,
    lng: 83.9983,
  },
  {
    id: 'bpkihs-dharan',
    cityId: 'dharan',
    cityEn: 'Dharan',
    cityNe: 'धरान',
    hospitalEn: 'BPKIHS (Ghopa Camp), Dharan',
    hospitalNe: 'बी.पी. कोइराला स्वास्थ्य विज्ञान प्रतिष्ठान, धरान',
    defaultGate: 'OPD Main Entrance',
    lat: 26.8086,
    lng: 87.2654,
  },
  {
    id: 'bharatpur-chitwan',
    cityId: 'bharatpur',
    cityEn: 'Bharatpur (Chitwan)',
    cityNe: 'भरतपुर (चितवन)',
    hospitalEn: 'Bharatpur Hospital, Chitwan',
    hospitalNe: 'भरतपुर अस्पताल, चितवन',
    defaultGate: 'Main Outpatient Gate',
    lat: 27.6813,
    lng: 84.4305,
  },
  {
    id: 'lumbini-butwal',
    cityId: 'butwal',
    cityEn: 'Butwal',
    cityNe: 'बुटवल',
    hospitalEn: 'Lumbini Provincial Hospital, Butwal',
    hospitalNe: 'लुम्बिनी प्रादेशिक अस्पताल, बुटवल',
    defaultGate: 'Main OPD Gate',
    lat: 27.7006,
    lng: 83.4483,
  },
];

export const NEPAL_EMERGENCY_NUMBERS = {
  police: '100',
  ambulance: '102',
  womenSeniorHelpline: '1145',
} as const;

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export function estimateEtaMinutes(km: number): number {
  if (km <= 0.3) return 3;
  return Math.max(4, Math.round(km * 4.2 + 2));
}

export function buildGoogleMapsDirectionsUrl(lat?: number | null, lng?: number | null, query?: string): string {
  if (typeof lat === 'number' && typeof lng === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || 'Nepal Hospital')}`;
}
