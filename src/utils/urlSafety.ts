export function safeUrl(url: string | undefined | null, fallback = '#'): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'tel:' ||
      parsed.protocol === 'mailto:'
    ) {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function formatPhoneLink(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  return digits ? `tel:${digits}` : '#';
}

export function formatWhatsAppLink(rawPhone: string, message?: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '#';
  const normalized = digits.length === 10 ? `1${digits}` : digits;
  const base = `https://wa.me/${normalized}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
