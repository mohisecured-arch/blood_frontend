export function resolveDonorPhoto(donor: {
  photoUrl?: string | null;
}): string | null {
  const raw = donor?.photoUrl?.trim();
  if (!raw || raw.startsWith('data:image/')) {
    return null;
  }
  return raw;
}
