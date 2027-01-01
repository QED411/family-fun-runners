// Compatible Smart Scales (iPhone Apple Health + Android Health Connect)
// & Group Weigh-In Tracker Helpers

export const COMPATIBLE_SCALES = [
  {
    id: 'withings-body-smart',
    name: 'Withings Body / Body Smart (Wi-Fi — Simplest Auto-Record)',
    badge: 'Simplest For Parents',
    priceRange: '$59–$99 US / £59–£89 UK / A$129–$169 AU',
    usersSupported: 'Auto-recognizes Manoj vs. Pallavi (up to 8 users)',
    syncsWith: 'Home Wi-Fi auto-upload → Apple Health & Android Health Connect (no phone needed in bathroom!)',
    highlight: 'Set up Wi-Fi once and forget it: just step on barefoot, it displays your initials, records weight automatically over Wi-Fi, and syncs to your phone. Turn off extra screens for simple weight-only display (or Eyes-Closed mode).',
    buyLinks: {
      us: 'https://www.amazon.com/s?k=Withings+Body+Wi-Fi+Scale',
      uk: 'https://www.amazon.co.uk/s?k=Withings+Body+Wi-Fi+Scale',
      au: 'https://www.amazon.com.au/s?k=Withings+Body+Wi-Fi+Scale',
    },
  },
  {
    id: 'eufy-p2-pro',
    name: 'Eufy Smart Scale P2 Pro (Wi-Fi + Bluetooth)',
    badge: 'Best Value Wi-Fi',
    priceRange: '$45–$60 US / £39–£49 UK / A$79 AU',
    usersSupported: 'Unlimited family profiles',
    syncsWith: 'Apple Health (iPhone) + Google Fit / Health Connect (Android) + Wi-Fi',
    highlight: 'Syncs silently over Wi-Fi so you never have to open an app while standing on it — great value if ordering 3–5 scales across households.',
    buyLinks: {
      us: 'https://www.amazon.com/s?k=Eufy+Smart+Scale+P2+Pro+WiFi',
      uk: 'https://www.amazon.co.uk/s?k=Eufy+Smart+Scale+P2+Pro+WiFi',
      au: 'https://www.amazon.com.au/s?k=Eufy+Smart+Scale+P2+Pro+WiFi',
    },
  },
  {
    id: 'renpho-elis',
    name: 'RENPHO Smart Body Composition Scale',
    badge: 'Budget Pick',
    priceRange: '$24–$35 US / £22–£30 UK / A$45 AU',
    usersSupported: 'Unlimited profiles (Bluetooth / Wi-Fi model)',
    syncsWith: 'Apple Health (iPhone) + Android Health Connect + Samsung Health',
    highlight: 'Ultra-affordable, super reliable Bluetooth/Wi-Fi option for guest rooms, Nottingham, or Canberra friends.',
    buyLinks: {
      us: 'https://www.amazon.com/s?k=RENPHO+WiFi+Smart+Scale',
      uk: 'https://www.amazon.co.uk/s?k=RENPHO+WiFi+Smart+Scale',
      au: 'https://www.amazon.com.au/s?k=RENPHO+WiFi+Smart+Scale',
    },
  },
];

export const HOUSEHOLD_SHIPPING_HUBS = [
  {
    id: 'briarcliff-ny',
    label: 'Briarcliff Manor, NY (5 Users)',
    members: 'Ashutosh, Punita, Aryan, Aniket, Aditya',
    region: 'us',
    recommended: 'Withings Body Smart (8-user Wi-Fi auto-ID) or Eufy P2 Pro',
    storeLabel: 'Order via Amazon US ↗',
  },
  {
    id: 'barbican-london',
    label: 'London – Barbican (3 Users)',
    members: 'Manoj, Pallavi, Shruti',
    region: 'uk',
    recommended: 'Withings Body Smart (Amazon UK) + Free InBody Scale at Nuffield Barbican!',
    storeLabel: 'Order via Amazon UK ↗',
  },
  {
    id: 'kings-langley-uk',
    label: 'Kings Langley, London (2 Users)',
    members: 'Ana & Gautam Bagga',
    region: 'uk',
    recommended: 'Eufy P2 Pro or Withings Body Smart (Amazon UK)',
    storeLabel: 'Order via Amazon UK ↗',
  },
  {
    id: 'nottingham-canberra',
    label: 'Nottingham (UK) & Canberra (AU)',
    members: 'Invited Friends & Family',
    region: 'au',
    recommended: 'RENPHO or Eufy P2 Pro (Amazon UK / Amazon AU)',
    storeLabel: 'Order via Amazon AU ↗',
  },
];

export function kgToLb(kg) {
  return Number((kg * 2.20462).toFixed(1));
}

export function lbToKg(lb) {
  return Number((lb / 2.20462).toFixed(2));
}

export function formatWeight(kg, unit = 'lb') {
  if (!kg || kg <= 0) return '--';
  return unit === 'kg' ? `${Number(kg).toFixed(1)} kg` : `${kgToLb(kg)} lb`;
}

export function computeWeighInTrend(weighIns) {
  if (!weighIns || weighIns.length === 0) {
    return {
      latest: null,
      deltaKg: 0,
      trendLabel: 'Ready for First Weigh-In',
      rolling7AvgKg: null,
    };
  }
  const sorted = [...weighIns].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const latest = sorted[0];
  const recent7 = sorted.slice(0, 7);
  const avg7 = recent7.reduce((s, w) => s + (w.weightKg || 0), 0) / recent7.length;
  const oldest = sorted[sorted.length - 1];
  const deltaKg = Number(((latest.weightKg || 0) - (oldest.weightKg || 0)).toFixed(2));

  let trendLabel = 'Baseline Locked ✓';
  if (sorted.length >= 2) {
    if (deltaKg <= -0.4) trendLabel = 'Trending Down ↘';
    else if (deltaKg >= 0.4) trendLabel = 'Building Mass ↗';
    else trendLabel = 'Steady Floor →';
  }
  return {
    latest,
    deltaKg,
    trendLabel,
    rolling7AvgKg: Number(avg7.toFixed(2)),
  };
}
