const MALE_DONOR_PHOTOS = [
  '/images/donors/donor-m1.jpg',
  '/images/donors/donor-m2.jpg',
  '/images/donors/donor-m3.jpg',
  '/images/donors/donor-m4.jpg',
];

const FEMALE_DONOR_PHOTOS = [
  '/images/donors/donor-f1.jpg',
  '/images/donors/donor-f2.jpg',
];

export function resolveDonorPhoto(donor: {
  id?: string | null;
  photoUrl?: string | null;
  gender?: string | null;
  displayName?: string | null;
  fullName?: string | null;
}): string {
  const raw = donor?.photoUrl?.trim();
  if (raw) return raw;

  const seed = `${donor?.id ?? ''}${donor?.displayName ?? donor?.fullName ?? ''}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const pool = donor?.gender === 'FEMALE' ? FEMALE_DONOR_PHOTOS : MALE_DONOR_PHOTOS;
  return pool[hash % pool.length];
}
