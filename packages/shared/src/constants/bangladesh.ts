/**
 * Bangladesh administrative geography (8 Divisions, 64 Districts) and phone/delivery helpers.
 */

export const BD_DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Sylhet',
  'Rangpur',
  'Mymensingh',
] as const;

export type BdDivision = (typeof BD_DIVISIONS)[number];

export const BD_DISTRICTS_BY_DIVISION: Record<BdDivision, readonly string[]> = {
  Dhaka: [
    'Dhaka',
    'Faridpur',
    'Gazipur',
    'Gopalganj',
    'Kishoreganj',
    'Madaripur',
    'Manikganj',
    'Munshiganj',
    'Narayanganj',
    'Narsingdi',
    'Rajbari',
    'Shariatpur',
    'Tangail',
  ],
  Chattogram: [
    'Bandarban',
    'Brahmanbaria',
    'Chandpur',
    'Chattogram',
    "Cox's Bazar",
    'Cumilla',
    'Feni',
    'Khagrachhari',
    'Lakshmipur',
    'Noakhali',
    'Rangamati',
  ],
  Rajshahi: [
    'Bogura',
    'Chapainawabganj',
    'Joypurhat',
    'Naogaon',
    'Natore',
    'Pabna',
    'Rajshahi',
    'Sirajganj',
  ],
  Khulna: [
    'Bagerhat',
    'Chuadanga',
    'Jashore',
    'Jhenaidah',
    'Khulna',
    'Kushtia',
    'Magura',
    'Meherpur',
    'Narail',
    'Satkhira',
  ],
  Barishal: ['Barguna', 'Barishal', 'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur'],
  Sylhet: ['Habiganj', 'Moulvibazar', 'Sunamganj', 'Sylhet'],
  Rangpur: [
    'Dinajpur',
    'Gaibandha',
    'Kurigram',
    'Lalmonirhat',
    'Nilphamari',
    'Panchagarh',
    'Rangpur',
    'Thakurgaon',
  ],
  Mymensingh: ['Jamalpur', 'Mymensingh', 'Netrokona', 'Sherpur'],
};

export const ALL_BD_DISTRICTS: readonly string[] = BD_DIVISIONS.flatMap(
  (division) => BD_DISTRICTS_BY_DIVISION[division],
);

/** Standard 11-digit Bangladesh mobile number (e.g., 01712345678). */
export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export type DeliveryZone = 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';

/**
 * Determines the 2-tier shipping zone from the selected Bangladesh district.
 */
export function getDeliveryZoneForDistrict(district: string): DeliveryZone {
  return district.trim().toLowerCase() === 'dhaka' ? 'INSIDE_DHAKA' : 'OUTSIDE_DHAKA';
}

/**
 * Validates that a district belongs to the specified Bangladesh division.
 */
export function isValidDistrictForDivision(division: BdDivision, district: string): boolean {
  return BD_DISTRICTS_BY_DIVISION[division].includes(district);
}
