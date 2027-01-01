// Hyper-Local Discovery Engine for Family Fun Runners
// Resolves ANY city/town globally via Open-Meteo Geocoding and filters races,
// parkruns, routes, coffee loops, and local grocery deals strictly to the user's location.

import { RACES_2027 } from './data.js';
import { CITY_COORDS, LOCAL_PARKRUNS, NEIGHBORHOOD_ROUTES } from './execution.js';
import { SUPERMARKET_HUBS } from './supermarkets.js';

export function slugifyClubId(name) {
  const clean = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return clean.length >= 3 ? clean : 'family-club';
}

export async function geocodeLocation(locationQuery) {
  const q = String(locationQuery || '').trim();
  if (!q) return null;

  // Fast path for known family hubs
  if (CITY_COORDS[q]) {
    const c = CITY_COORDS[q];
    const countryCode = q.includes('NY') ? 'US' : q.includes('AU') ? 'AU' : 'GB';
    return {
      name: q,
      lat: c.lat,
      lon: c.lon,
      countryCode,
      unit: c.unit,
      weightUnit: countryCode === 'US' ? 'lb' : 'kg',
    };
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('geocode failed');
    const data = await resp.json();
    const hit = data.results?.[0];
    if (!hit) return null;
    const countryCode = (hit.country_code || 'US').toUpperCase();
    const label = [hit.name, hit.admin1, countryCode].filter(Boolean).join(', ');
    return {
      name: label,
      lat: hit.latitude,
      lon: hit.longitude,
      countryCode,
      unit: countryCode === 'US' ? 'F' : 'C',
      weightUnit: countryCode === 'US' ? 'lb' : 'kg',
    };
  } catch {
    return {
      name: q,
      lat: 51.5074,
      lon: -0.1278,
      countryCode: 'GB',
      unit: 'C',
      weightUnit: 'kg',
    };
  }
}

export async function fetchWeatherForCoords(lat, lon, unit = 'C') {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,wind_speed_10m&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&forecast_days=2&timezone=auto`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('weather error');
    const data = await resp.json();
    const minC = data.daily?.temperature_2m_min?.[1] ?? data.current?.temperature_2m ?? 10;
    const maxC = data.daily?.temperature_2m_max?.[1] ?? minC + 5;
    const morningC = Math.round(minC + (maxC - minC) * 0.35);
    const rainProb = data.daily?.precipitation_probability_max?.[1] ?? 0;
    const windKmh = Math.round(data.current?.wind_speed_10m ?? 10);
    return {
      source: 'live',
      tempC: morningC,
      tempF: Math.round((morningC * 9) / 5 + 32),
      unit,
      rainLikely: rainProb >= 40,
      rainProb,
      windKmh,
    };
  } catch {
    return {
      source: 'seasonal',
      tempC: 10,
      tempF: 50,
      unit,
      rainLikely: false,
      rainProb: 20,
      windKmh: 10,
    };
  }
}

export function detectCountryFromCity(city) {
  const s = String(city || '').toLowerCase();
  if (s.includes('ny') || s.includes('usa') || s.includes(', us') || s.includes('briarcliff') || s.includes('california') || s.includes('texas') || s.includes('new york') || s.includes('boston') || s.includes('chicago')) {
    return 'US';
  }
  if (s.includes('au') || s.includes('canberra') || s.includes('sydney') || s.includes('melbourne') || s.includes('brisbane') || s.includes('australia')) {
    return 'AU';
  }
  if (s.includes('uk') || s.includes('gb') || s.includes('london') || s.includes('barbican') || s.includes('kings langley') || s.includes('nottingham') || s.includes('manchester') || s.includes('england') || s.includes('scotland')) {
    return 'GB';
  }
  return 'GLOBAL';
}

export function getLocalRacesForCity(city) {
  const s = String(city || '').toLowerCase();

  // Exact/curated hub match first (presents ONLY local events so users don't wade through other cities!)
  if (s.includes('briarcliff') || s.includes('tarrytown') || s.includes('westchester') || s.includes('new york') || s.includes('nyc')) {
    return {
      isCurated: true,
      localEvents: RACES_2027.filter((r) => r.cityHub === 'Briarcliff Manor, NY'),
      searchLinks: buildRaceFinderLinks(city, 'US'),
    };
  }
  if (s.includes('barbican') || s.includes('kings langley') || s.includes('london') || s.includes('watford')) {
    return {
      isCurated: true,
      localEvents: RACES_2027.filter((r) => r.cityHub.includes('London')),
      searchLinks: buildRaceFinderLinks(city, 'GB'),
    };
  }
  if (s.includes('nottingham')) {
    return {
      isCurated: true,
      localEvents: RACES_2027.filter((r) => r.cityHub === 'Nottingham, UK'),
      searchLinks: buildRaceFinderLinks(city, 'GB'),
    };
  }
  if (s.includes('canberra')) {
    return {
      isCurated: true,
      localEvents: RACES_2027.filter((r) => r.cityHub === 'Canberra, AU'),
      searchLinks: buildRaceFinderLinks(city, 'AU'),
    };
  }

  // Dynamic hyper-local race & fun-run generator for ANY new trial family city!
  const country = detectCountryFromCity(city);
  const shortCity = String(city || 'Your City').split(',')[0].trim();
  const searchLinks = buildRaceFinderLinks(shortCity, country);

  return {
    isCurated: false,
    localEvents: [
      {
        id: 'local-half',
        cityHub: city,
        name: `Local Half Marathons near ${shortCity}`,
        date: 'Autumn / Nov 2027 Window',
        status: 'Local Search',
        distances: 'Half Marathon (13.1 mi / 21.1 km)',
        terrain: `Filtered specifically around ${shortCity}`,
        highlight: `One tap opens verified Half Marathons near ${shortCity} so your family doesn’t have to search around.`,
        url: searchLinks.halfUrl,
      },
      {
        id: 'local-funrun',
        cityHub: city,
        name: `5K & 10K Family Fun Runs near ${shortCity}`,
        date: 'Upcoming Local Dates',
        status: 'Local Search',
        distances: '5K, 10K & Kids Fun Runs',
        terrain: `Beginner & family-friendly events around ${shortCity}`,
        highlight: `Great starter milestones for kids, parents & beginners building up together in ${shortCity}.`,
        url: searchLinks.funRunUrl,
      },
    ],
    searchLinks,
  };
}

function buildRaceFinderLinks(city, country) {
  const q = encodeURIComponent(city);
  if (country === 'GB') {
    return {
      halfUrl: `https://findarace.com/half-marathons?location=${q}`,
      funRunUrl: `https://findarace.com/running?location=${q}`,
      label: 'Find A Race UK',
    };
  }
  if (country === 'AU') {
    return {
      halfUrl: `https://www.runningcalendar.com.au/calendar/running/?search=${q}`,
      funRunUrl: `https://www.runningcalendar.com.au/calendar/running/?search=${q}`,
      label: 'Running Calendar AU',
    };
  }
  return {
    halfUrl: `https://runsignup.com/Races?name=${q}`,
    funRunUrl: `https://findarace.com/us/running?location=${q}`,
    label: 'RunSignup / Find A Race',
  };
}

export function getLocalParkrunForCity(city) {
  if (LOCAL_PARKRUNS[city]) return LOCAL_PARKRUNS[city];

  const s = String(city || '').toLowerCase();
  if (s.includes('barbican')) return LOCAL_PARKRUNS['London – Barbican'];
  if (s.includes('kings langley')) return LOCAL_PARKRUNS['Kings Langley, London'];
  if (s.includes('nottingham')) return LOCAL_PARKRUNS['Nottingham, UK'];
  if (s.includes('canberra')) return LOCAL_PARKRUNS['Canberra, AU'];
  if (s.includes('briarcliff')) return LOCAL_PARKRUNS['Briarcliff Manor, NY'];

  const country = detectCountryFromCity(city);
  const shortCity = String(city || 'Your Area').split(',')[0].trim();
  const isAU = country === 'AU';
  const isUK = country === 'GB';
  const domain = isUK ? 'parkrun.org.uk' : isAU ? 'parkrun.com.au' : 'parkrun.us';

  return {
    registerUrl: `https://www.${domain}/register/`,
    country: isUK ? 'UK' : isAU ? 'Australia' : 'Local',
    startTime: isAU ? 'Every Saturday • 8:00 AM' : 'Every Saturday • 9:00 AM',
    startHour: isAU ? 8 : 9,
    startMin: 0,
    events: [
      {
        name: `Closest Saturday parkrun to ${shortCity}`,
        location: `Tap to open the official parkrun events map centered near ${shortCity}`,
        vibe: 'Free weekly 5K walk, jog or run — register once for your barcode',
        coffee: `Post-run coffee near ${shortCity} start line`,
        url: `https://www.${domain}/events/events/`,
      },
    ],
  };
}

export function getLocalRouteForCity(city) {
  if (NEIGHBORHOOD_ROUTES[city]?.[0]) return NEIGHBORHOOD_ROUTES[city][0];
  const shortCity = String(city || 'Your Neighborhood').split(',')[0].trim();
  return {
    name: `${shortCity} Park / Trail Out-and-Back Loop`,
    distance: '2.0 – 5.0 mi',
    vibe: `Local greenway or park loop right near ${shortCity} — flat, safe & easy to repeat`,
    coffeeStop: `Local independent coffee shop on your return loop in ${shortCity}`,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`running park trail and coffee near ${shortCity}`)}`,
  };
}

export function getLocalSupermarketsForCity(city) {
  const s = String(city || '').toLowerCase();
  if (s.includes('barbican')) return SUPERMARKET_HUBS.find((h) => h.hubId === 'barbican');
  if (s.includes('briarcliff')) return SUPERMARKET_HUBS.find((h) => h.hubId === 'briarcliff');
  if (s.includes('kings langley')) return SUPERMARKET_HUBS.find((h) => h.hubId === 'kings-langley');
  if (s.includes('nottingham') || s.includes('canberra')) {
    return SUPERMARKET_HUBS.find((h) => h.hubId === 'nottingham-canberra');
  }

  const country = detectCountryFromCity(city);
  const shortCity = String(city || 'Your City').split(',')[0].trim();
  if (country === 'US') {
    return {
      hubId: 'local-us',
      cityMatch: city,
      label: `Local Groceries near ${shortCity} (US)`,
      stores: [
        {
          name: `Whole Foods Market / Trader Joe’s (${shortCity})`,
          loyaltyTip: 'Prime deals save an extra 10% on yellow tags — watch Greek yogurt, tofu, paneer & berries.',
          dealsUrl: 'https://www.wholefoodsmarket.com/sales-flyer',
          vegUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`supermarket near ${shortCity}`)}`,
          topDealsToWatch: ['0% Greek Yogurt / Skyr, Extra-Firm Tofu, Black Beans, Lentils & Frozen Berries'],
        },
      ],
    };
  }
  if (country === 'AU') {
    return {
      hubId: 'local-au',
      cityMatch: city,
      label: `Local Groceries near ${shortCity} (AU)`,
      stores: [
        {
          name: `Woolworths, Coles & Aldi (${shortCity})`,
          loyaltyTip: 'Check Wednesday half-price catalogues for Chobani/YoPRO Greek yogurt, tofu, lentils & almonds.',
          dealsUrl: 'https://www.woolworths.com.au/shop/browse/specials',
          vegUrl: 'https://www.coles.com.au/on-special',
          topDealsToWatch: ['Chobani Fit / 0% Greek Yogurt, Organic Tofu, Paneer, Lentils & Seasonal Veg'],
        },
      ],
    };
  }
  return {
    hubId: 'local-uk',
    cityMatch: city,
    label: `Local Groceries near ${shortCity}`,
    stores: [
      {
        name: `Waitrose, Tesco, Sainsbury’s & Aldi (${shortCity})`,
        loyaltyTip: 'Pair Aldi Super 6 fresh produce with Waitrose myWaitrose / Tesco Clubcard / Nectar protein offers.',
        dealsUrl: 'https://www.waitrose.com/ecom/shop/browse/offers',
        vegUrl: 'https://www.aldi.co.uk/c/groceries/super-6',
        topDealsToWatch: ['0% Greek Yogurt / Skyr, Paneer, Tofoo, Lentils, Oats & Super 6 Produce'],
      },
    ],
  };
}
