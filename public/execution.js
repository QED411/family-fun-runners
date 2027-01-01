// Execution Engine: Live Weather Clothing Kit, Neighborhood Coffee Routes,
// Music/Podcast Launcher, Jocko Grit Quotes, Live Earbud Coach (GPS + Bluetooth HR),
// and History vs. Next-Target Debrief.

export const CITY_COORDS = {
  'Briarcliff Manor, NY': { lat: 41.1456, lon: -73.8235, unit: 'F', fallbackTempC: 1, fallbackRain: false },
  'London – Barbican': { lat: 51.5202, lon: -0.0938, unit: 'C', fallbackTempC: 7, fallbackRain: true },
  'Kings Langley, London': { lat: 51.7145, lon: -0.4496, unit: 'C', fallbackTempC: 6, fallbackRain: true },
  'Nottingham, UK': { lat: 52.9548, lon: -1.1581, unit: 'C', fallbackTempC: 5, fallbackRain: true },
  'Canberra, AU': { lat: -35.2809, lon: 149.13, unit: 'C', fallbackTempC: 21, fallbackRain: false },
};

export const NEIGHBORHOOD_ROUTES = {
  'Briarcliff Manor, NY': [
    {
      name: 'Rockefeller Preserve — Swan Lake Carriage Loop',
      distance: '3.2 – 5.0 mi',
      vibe: 'Groomed dirt trails, rolling hills (exact Pocantico race surface!)',
      coffeeStop: 'Black Cow Coffee (Pleasantville) or Muddy Water Coffee (Tarrytown)',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rockefeller+State+Park+Preserve+and+Black+Cow+Coffee+Pleasantville+NY',
    },
    {
      name: 'North County Trailway — Briarcliff Out & Back',
      distance: '2.0 – 6.0 mi',
      vibe: 'Flat, paved, zero cars — effortless Zone 2 cruise',
      coffeeStop: 'The Briarcliff Pantry / Village Coffee Stop on return',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=North+County+Trailway+Briarcliff+Manor+NY',
    },
  ],
  'London – Barbican': [
    {
      name: 'Barbican → Regent’s Canal Towpath Loop',
      distance: '2.5 – 5.0 mi',
      vibe: 'Flat waterside path — great for walk-jog intervals & half-marathon build',
      coffeeStop: 'WatchHouse (Barbican / St John St) or Free myWaitrose Coffee at Waitrose Barbican!',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Barbican+to+Regents+Canal+and+Waitrose+Barbican+London',
    },
    {
      name: 'Nuffield Health Barbican Treadmill + Pool Combo',
      distance: '30 – 45 min indoor',
      vibe: 'Rain-proof cushioned treadmill walk-jog + 15 min pool recovery',
      coffeeStop: 'Origin Coffee / Waitrose Barbican post-workout coffee',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nuffield+Health+Barbican+Fitness+Wellbeing+Gym+London',
    },
  ],
  'Kings Langley, London': [
    {
      name: 'Grand Union Canal Towpath — Kings Langley Out & Back',
      distance: '2.5 – 6.0 mi',
      vibe: 'Traffic-free flat towpath right out the door',
      coffeeStop: 'Fred & Ginger Coffee (Kings Langley High St) on the return loop',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Grand+Union+Canal+Kings+Langley+and+Fred+and+Ginger+Coffee',
    },
  ],
  'Nottingham, UK': [
    {
      name: 'Victoria Embankment & River Trent Bridge Loop',
      distance: '3.0 – 5.5 mi',
      vibe: 'Flat riverside tarmac — mirrors Nottingham MoRun / Robin Hood vibe',
      coffeeStop: '200 Degrees Coffee or Outpost Coffee on return',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Victoria+Embankment+Nottingham+and+200+Degrees+Coffee',
    },
  ],
  'Canberra, AU': [
    {
      name: 'Lake Burley Griffin Bridge-to-Bridge Loop',
      distance: '3.1 – 5.6 mi (5–9 km)',
      vibe: 'Iconic flat waterfront — exact Run Canberra course feel',
      coffeeStop: 'Margot Espresso Bar (West Basin) or ONA Coffee on return',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lake+Burley+Griffin+and+Margot+Espresso+Bar+Canberra',
    },
  ],
};

export const AUDIO_PRESETS = [
  {
    id: 'jocko-grit',
    type: 'Podcast',
    title: 'Jocko Podcast — Discipline & Ownership',
    vibe: 'Best for early cold mornings when you don’t feel like going',
    spotifyUrl: 'https://open.spotify.com/search/Jocko%20Podcast',
    appleUrl: 'https://podcasts.apple.com/search?term=Jocko+Podcast',
  },
  {
    id: 'zone2-science',
    type: 'Podcast',
    title: 'Huberman Lab / Rich Roll — Endurance & Habits',
    vibe: 'Long Zone 2 walk-jogs & weekend canal/preserve runs',
    spotifyUrl: 'https://open.spotify.com/search/Huberman%20Lab%20endurance',
    appleUrl: 'https://podcasts.apple.com/search?term=Rich+Roll+Podcast',
  },
  {
    id: 'cadence-170',
    type: 'Music',
    title: '170 BPM Running Cadence & Bollywood/Bhangra Beats',
    vibe: 'Locks your stride rhythm on steady runs & Nuffield treadmill intervals',
    spotifyUrl: 'https://open.spotify.com/search/170%20BPM%20running%20playlist',
    appleUrl: 'https://music.youtube.com/search?q=170+bpm+running+workout+mix',
  },
  {
    id: 'calm-walk',
    type: 'Music',
    title: 'Morning Walk & Mobility Focus',
    vibe: 'Easy warm-up, Nuffield stretch, or parents’ morning canal walk',
    spotifyUrl: 'https://open.spotify.com/search/morning%20walk%20feel%20good',
    appleUrl: 'https://music.youtube.com/search?q=morning+walk+uplifting+playlist',
  },
];

export const GRIT_QUOTES = [
  {
    quote: 'Discipline equals freedom. Don’t negotiate with the morning alarm — execute the plan.',
    author: 'Jocko Willink',
    audioLine: 'Discipline equals freedom. Stop negotiating with how you feel and take the next step.',
  },
  {
    quote: 'Tired? Good. Cold outside? Good. Rainy? Good. That means you get tougher today.',
    author: 'Jocko Willink',
    audioLine: 'Feeling tired? Good. Weather rough? Good. That is how you build real endurance.',
  },
  {
    quote: 'Don’t expect to be motivated every day to get out there and make things happen. You won’t be. Count on discipline.',
    author: 'Jocko Willink',
    audioLine: 'Motivation fades. Discipline shows up. Stay smooth, stay steady, keep moving forward.',
  },
  {
    quote: 'You do not rise to the level of your goals. You fall to the level of your systems and your health floor.',
    author: 'James Clear',
    audioLine: 'Raise your health floor. Just 1 percent better today compounds all the way to November 2027.',
  },
  {
    quote: 'Only the disciplined ones in life are free. Keep your shoulders relaxed and your stride light.',
    author: 'Eliud Kipchoge',
    audioLine: 'Relax your jaw, drop your shoulders, breathe easy. Smile through the mile like Kipchoge.',
  },
  {
    quote: 'When your mind says you’re done, you’re only at 40% of what you’re actually capable of.',
    author: 'David Goggins',
    audioLine: 'Your mind quits before your body does. Hold your form for two more minutes — you own this pace.',
  },
  {
    quote: 'We suffer more often in imagination than in reality. Lace up, step outside, and win the first five minutes.',
    author: 'Seneca',
    audioLine: 'The hardest part was lacing up your shoes and walking out the door. You already won.',
  },
];

export async function fetchTomorrowWeather(city) {
  const info = CITY_COORDS[city] || CITY_COORDS['London – Barbican'];
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${info.lat}&longitude=${info.lon}&current=temperature_2m,precipitation,wind_speed_10m&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&forecast_days=2&timezone=auto`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('weather fetch failed');
    const data = await resp.json();
    // Morning temp estimate: average of tomorrow min and current/max
    const minC = data.daily?.temperature_2m_min?.[1] ?? data.current?.temperature_2m ?? info.fallbackTempC;
    const maxC = data.daily?.temperature_2m_max?.[1] ?? minC + 5;
    const morningC = Math.round(minC + (maxC - minC) * 0.35);
    const rainProb = data.daily?.precipitation_probability_max?.[1] ?? 0;
    const windKmh = Math.round(data.current?.wind_speed_10m ?? 10);
    return {
      source: 'live',
      tempC: morningC,
      tempF: Math.round((morningC * 9) / 5 + 32),
      unit: info.unit,
      rainLikely: rainProb >= 40,
      rainProb,
      windKmh,
    };
  } catch {
    const morningC = info.fallbackTempC;
    return {
      source: 'seasonal',
      tempC: morningC,
      tempF: Math.round((morningC * 9) / 5 + 32),
      unit: info.unit,
      rainLikely: info.fallbackRain,
      rainProb: info.fallbackRain ? 55 : 15,
      windKmh: 12,
    };
  }
}

export function getClothingRecommendation(weather) {
  const t = weather?.tempC ?? 8;
  const rain = Boolean(weather?.rainLikely);
  const windy = (weather?.windKmh ?? 0) >= 22;

  if (t <= 3) {
    return {
      headline: 'Cold Weather Layering (Dress as if it’s 10° warmer once moving)',
      moodEmoji: '🥶',
      accent: '#007AFF',
      layers: [
        { icon: '🧥', item: rain ? 'Waterproof Breathable Shell' : 'Thermal Long-Sleeve + Windproof Gilet/Jacket' },
        { icon: '👖', item: 'Full-Length Running Tights / Thermal Joggers' },
        { icon: '🧤', item: 'Lightweight Running Gloves + Ear-Warming Beanie' },
        { icon: '👟', item: 'Cushioned Trainers + Merino Wool Socks' },
        { icon: '🎧', item: 'Charged Earbuds + Watch / Phone Charged to 100%' },
      ],
    };
  }
  if (t <= 11) {
    return {
      headline: rain ? 'Crisp & Damp — Light Shell + Brim Cap' : 'Crisp Endurance Weather — Ideal Running Temp!',
      moodEmoji: rain ? '🌧️' : '🌤️',
      accent: '#5856D6',
      layers: [
        { icon: '👕', item: 'Moisture-Wicking Long-Sleeve Top (or Tee + Light Gilet)' },
        { icon: '🧥', item: rain || windy ? 'Packable Rain/Wind Shell + Peaked Cap (keeps rain off eyes)' : 'Light Half-Zip (easy to tie around waist if warm)' },
        { icon: '👖', item: 'Running Tights or Track Pants' },
        { icon: '🧤', item: 'Thin Gloves (optional for first 10 mins)' },
        { icon: '👟', item: 'Trainers + Charged Earbuds by the Front Door' },
      ],
    };
  }
  if (t <= 18) {
    return {
      headline: 'Perfect Mild Run Conditions — Light & Breathable',
      moodEmoji: '☀️',
      accent: '#34C759',
      layers: [
        { icon: '👕', item: 'Breathable Tech T-Shirt (light colour)' },
        { icon: '🩳', item: 'Running Shorts or Light 7/8 Leggings' },
        { icon: '🧢', item: rain ? 'Lightweight Rain Cap' : 'Sun Cap + Sunglasses' },
        { icon: '💧', item: 'Handheld Water Bottle + Electrolytes' },
        { icon: '👟', item: 'Trainers + Charged Earbuds' },
      ],
    };
  }
  return {
    headline: 'Warm Session — Hydrate Early & Keep Pace Easy',
    moodEmoji: '🔥',
    accent: '#FF9500',
    layers: [
      { icon: '🎽', item: 'Ultra-Light Singlet or Loose Mesh Tee' },
      { icon: '🩳', item: 'Breathable Split Shorts + Anti-Chafe' },
      { icon: '🧴', item: 'SPF 50 Sunscreen + Ventilated Cap + Sunglasses' },
      { icon: '💧', item: 'Cold Electrolyte Bottle (500ml pre-run)' },
      { icon: '👟', item: 'Light Trainers + Charged Earbuds' },
    ],
  };
}

export function computeHistoryDebrief(profile, myLogs) {
  const now = Date.now();
  const dayMs = 86400000;
  let thisWeekMiles = 0;
  let prevWeekMiles = 0;
  let thisWeekSessions = 0;
  let prevWeekSessions = 0;

  for (const log of myLogs || []) {
    const ts = new Date(log.createdAt || `${log.loggedDate}T12:00:00`).getTime();
    const ageDays = (now - ts) / dayMs;
    if (ageDays <= 7) {
      thisWeekMiles += log.miles || 0;
      if (log.type !== 'meal') thisWeekSessions += 1;
    } else if (ageDays <= 14) {
      prevWeekMiles += log.miles || 0;
      if (log.type !== 'meal') prevWeekSessions += 1;
    }
  }

  const streak = profile?.currentStreak || 0;
  const best = profile?.bestStreak || 0;
  const milesDelta = Number((thisWeekMiles - prevWeekMiles).toFixed(1));
  const nextMileTarget = Number(Math.max(1.5, Math.min(13.1, (thisWeekMiles / Math.max(1, thisWeekSessions)) + 0.25)).toFixed(2));

  let nextAim = '';
  if (thisWeekSessions === 0) {
    nextAim = 'Win Day 1: Lay out your clothes tonight and complete just 15–20 minutes tomorrow to ignite your streak.';
  } else if (streak > 0 && streak < best) {
    nextAim = `You are ${best - streak} day${best - streak === 1 ? '' : 's'} away from tying your record ${best}-day streak! Next run target: ${nextMileTarget} mi at calm Zone 2 pace.`;
  } else if (streak >= best && streak >= 3) {
    nextAim = `NEW PERSONAL RECORD STREAK (${streak} days)! Keep the floor unbroken tomorrow — aim for ${nextMileTarget} mi or 20 min compound strength.`;
  } else {
    nextAim = `Solid momentum (${thisWeekSessions} session${thisWeekSessions === 1 ? '' : 's'} in 7 days). Next workout: nudge distance to ${nextMileTarget} mi (+1% better!) and hit your post-run veg protein within 30 min.`;
  }

  return {
    thisWeekMiles: Number(thisWeekMiles.toFixed(1)),
    prevWeekMiles: Number(prevWeekMiles.toFixed(1)),
    milesDelta,
    thisWeekSessions,
    prevWeekSessions,
    streak,
    best,
    nextMileTarget,
    nextAim,
  };
}

// --- Earbud Voice Coach (Web Speech API) ---
export function speakCoachCue(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.02;
    utter.pitch = 1.0;
    utter.volume = 1.0;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

// --- Haversine Distance (miles) ---
export function haversineMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// --- Web Bluetooth Standard Heart Rate Monitor (0x180D) ---
export async function connectBluetoothHeartRate(onBpm, onError) {
  if (!navigator.bluetooth) {
    onError?.('Direct Bluetooth HR pairing works in Chrome on Android/Desktop. On iPhone, your Apple Watch syncs automatically via the iOS companion app or Apple Health Shortcut!');
    return null;
  }
  try {
    const device = await navigator.bluetooth.requestDevice({
      filters: [{ services: ['heart_rate'] }],
    });
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService('heart_rate');
    const char = await service.getCharacteristic('heart_rate_measurement');
    await char.startNotifications();
    char.addEventListener('characteristicvaluechanged', (event) => {
      const value = event.target.value;
      const flags = value.getUint8(0);
      const is16Bit = (flags & 0x01) !== 0;
      const bpm = is16Bit ? value.getUint16(1, true) : value.getUint8(1);
      onBpm(bpm);
    });
    return device;
  } catch (err) {
    onError?.(err?.message || 'Bluetooth HR pairing cancelled.');
    return null;
  }
}

// Tanaka et al. (2001): max HR ~= 208 - 0.7 x age. An estimate; a tested max HR is better.
export function estimateMaxHr(age) {
  const a = Number(age);
  if (!Number.isFinite(a) || a < 5 || a > 100) return null;
  return Math.round(208 - 0.7 * a);
}

const ZONE_STYLE = {
  z1: { zone: 'Zone 1', label: 'Warm-Up / Easy Walk', color: '#00C7F2' },
  z2: { zone: 'Zone 2', label: 'Sweet Spot Endurance!', color: '#34C759' },
  z3: { zone: 'Zone 3', label: 'Steady Tempo', color: '#FF9500' },
  z4: { zone: 'Zone 4+', label: 'Hard — Ease Back to Zone 2', color: '#FA114F' },
};

// With an age, zones are % of estimated max HR (<60, 60-70, 70-80, 80+).
// Without one, falls back to the original fixed adult thresholds.
export function getHrZone(bpm, age) {
  if (!bpm) return { zone: '--', label: 'Not Connected', color: 'var(--text-muted)' };
  const maxHr = estimateMaxHr(age);
  if (maxHr) {
    const pct = bpm / maxHr;
    if (pct < 0.6) return ZONE_STYLE.z1;
    if (pct < 0.7) return ZONE_STYLE.z2;
    if (pct < 0.8) return ZONE_STYLE.z3;
    return ZONE_STYLE.z4;
  }
  if (bpm < 115) return { zone: 'Zone 1', label: 'Warm-Up / Easy Walk', color: '#00C7F2' };
  if (bpm < 138) return { zone: 'Zone 2', label: 'Sweet Spot Endurance!', color: '#34C759' };
  if (bpm < 156) return { zone: 'Zone 3', label: 'Steady Tempo', color: '#FF9500' };
  return { zone: 'Zone 4+', label: 'Hard — Ease Back to Zone 2', color: '#FA114F' };
}

export const LOCAL_PARKRUNS = {
  'London – Barbican': {
    registerUrl: 'https://www.parkrun.org.uk/register/',
    country: 'UK',
    startTime: 'Every Saturday • 9:00 AM',
    startHour: 9,
    startMin: 0,
    events: [
      {
        name: 'Highbury Fields parkrun',
        location: 'Highbury Fields, Islington, N5 (~15 min from Barbican)',
        vibe: 'All-tarmac paths, super friendly for walkers, beginners & runners',
        coffee: 'Local Islington cafes right on Upper Street',
        url: 'https://www.parkrun.org.uk/highburyfields/',
      },
      {
        name: 'Mile End parkrun',
        location: 'Mile End Park, E3 (Hammersmith & City line direct from Barbican)',
        vibe: 'Flat canal-side tarmac loop',
        coffee: 'Pavilion Cafe / Regent’s Canal coffee stop',
        url: 'https://www.parkrun.org.uk/mileend/',
      },
      {
        name: 'Burgess parkrun',
        location: 'Burgess Park, SE5 (quick bus from City/Barbican)',
        vibe: 'Fast, wide, flat park paths',
        coffee: 'Fowlds Cafe / Park cafe',
        url: 'https://www.parkrun.org.uk/burgess/',
      },
    ],
  },
  'Kings Langley, London': {
    registerUrl: 'https://www.parkrun.org.uk/register/',
    country: 'UK',
    startTime: 'Every Saturday • 9:00 AM',
    startHour: 9,
    startMin: 0,
    events: [
      {
        name: 'Cassiobury parkrun (Watford)',
        location: 'Cassiobury Park, Watford, WD18 7LB (~10 min from Kings Langley)',
        vibe: 'Flat, fast tarmac 2.5 laps — brilliant family atmosphere',
        coffee: 'Cafe in the Park (official post-parkrun coffee!)',
        url: 'https://www.parkrun.org.uk/cassiobury/',
      },
      {
        name: 'Gadebridge parkrun (Hemel Hempstead)',
        location: 'Gadebridge Park, HP1 3AQ (free car park off Gadebridge Lane)',
        vibe: 'Scenic park paths, gentle hills',
        coffee: 'Old Town High Street coffee shops (HP1 3AH)',
        url: 'https://www.parkrun.org.uk/gadebridge/',
      },
      {
        name: 'Leavesden Country parkrun',
        location: 'Leavesden Country Park, WD5 (~3 miles away)',
        vibe: 'Easy woodland & park loop',
        coffee: 'Woodlands Cafe on site',
        url: 'https://www.parkrun.org.uk/leavesdencountry/',
      },
    ],
  },
  'Nottingham, UK': {
    registerUrl: 'https://www.parkrun.org.uk/register/',
    country: 'UK',
    startTime: 'Every Saturday • 9:00 AM',
    startHour: 9,
    startMin: 0,
    events: [
      {
        name: 'Forest Rec parkrun',
        location: 'Forest Recreation Ground, Nottingham, NG7 6HB',
        vibe: 'Central, welcoming, great weekly habit anchor',
        coffee: 'Homemade Pavilion Cafe right at the finish',
        url: 'https://www.parkrun.org.uk/forestrec/',
      },
      {
        name: 'Colwick parkrun',
        location: 'Colwick Country Park, NG2 4BH',
        vibe: 'Flat scenic lake loop — great for walkers & PBs',
        coffee: 'Daleside Cafe post-run',
        url: 'https://www.parkrun.org.uk/colwick/',
      },
    ],
  },
  'Canberra, AU': {
    registerUrl: 'https://www.parkrun.com.au/register/',
    country: 'Australia',
    startTime: 'Every Saturday • 8:00 AM',
    startHour: 8,
    startMin: 0,
    events: [
      {
        name: 'Burley Griffin parkrun',
        location: 'Pescott Lane, Weston Park, Yarralumla, ACT',
        vibe: 'Stunning flat lakeside tarmac out-and-back — pram & walker friendly',
        coffee: 'Station Stop Café (official post-parkrun coffee!)',
        url: 'https://www.parkrun.com.au/burleygriffin/',
      },
      {
        name: 'Ginninderra parkrun',
        location: 'John Knight Memorial Park, Belconnen, ACT',
        vibe: 'Fast flat lakeside 5K loop',
        coffee: 'Local Belconnen cafes post-run',
        url: 'https://www.parkrun.com.au/ginninderra/',
      },
    ],
  },
  'Briarcliff Manor, NY': {
    registerUrl: 'https://www.parkrun.us/register/',
    country: 'USA',
    startTime: 'Every Saturday • 8:30 AM (Family 5K) / 9:00 AM (parkrun USA)',
    startHour: 8,
    startMin: 30,
    events: [
      {
        name: 'Saturday Family 5K — Rockefeller Preserve / North County Trail',
        location: 'Rockwood Hall / Swan Lake, Briarcliff Manor & Sleepy Hollow, NY',
        vibe: 'Syncs with UK/AU family parkrun Saturdays on Ash’s exact Pocantico trails!',
        coffee: 'Black Cow Coffee (Pleasantville) or Muddy Water Coffee',
        url: 'https://www.pocanticohillsmarathon.com/',
      },
      {
        name: 'Delaware and Raritan Canal parkrun (Closest official parkrun)',
        location: 'Somerset, NJ (official free timed parkrun USA 5K, Sat 9:00 AM)',
        vibe: 'Flat scenic canal towpath — worth a fun road-trip Saturday!',
        coffee: 'Local canal cafe',
        url: 'https://www.parkrun.us/delawareandraritancanal/',
      },
    ],
  },
};

export const MICRO_WINS = [
  {
    id: 'clothes-prepped',
    label: 'Got my clothes laid out tonight',
    badgeIcon: '🥷',
    badgeName: 'Night-Before Ninja',
    hype: 'HELLZ YES — Go get it, you did it!! Clothes prepped = tomorrow morning is already 80% won!',
    xp: 10,
  },
  {
    id: 'earbuds-charged',
    label: 'Charged earbuds & watch / phone',
    badgeIcon: '🎧',
    badgeName: 'Zero-Excuse Pro',
    hype: 'BOOM!! Zero morning friction left — you are locked and loaded!',
    xp: 10,
  },
  {
    id: 'water-first',
    label: 'Drank 500ml water on wake-up',
    badgeIcon: '💧',
    badgeName: 'Hydration Hero',
    hype: 'YESSS!! Hydrated before caffeine — champion start to the day!',
    xp: 10,
  },
  {
    id: 'stepped-outside',
    label: 'Put trainers on & stepped out the door',
    badgeIcon: '👟',
    badgeName: 'Doorstep Victor',
    hype: 'HELLZ YES YOU DID IT!! Stepping out the door is the hardest rep of the entire day!',
    xp: 15,
  },
  {
    id: 'prep-4pm',
    label: 'Had 4pm coffee / pre-arrival prep',
    badgeIcon: '☕',
    badgeName: '4PM Strategist',
    hype: 'GENIUS PLAY!! You just outsmarted the 6:30 PM walk-in snack ambush!',
    xp: 15,
  },
  {
    id: 'closed-kitchen',
    label: 'Closed kitchen before 9pm fridge trap',
    badgeIcon: '🛡️',
    badgeName: 'Fridge-Raid Slayer',
    hype: 'UNSTOPPABLE!! 9pm fridge raid defeated — fasting streak protected!',
    xp: 15,
  },
  {
    id: 'parkrun-registered',
    label: 'Got my free parkrun barcode',
    badgeIcon: '🌳',
    badgeName: 'parkrun Ready',
    hype: 'WELCOME TO THE SATURDAY CREW!! Free 5K community momentum unlocked!',
    xp: 20,
  },
];

