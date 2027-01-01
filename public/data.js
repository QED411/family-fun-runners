export const CITY_HUBS = [
  'Briarcliff Manor, NY',
  'London – Barbican',
  'Kings Langley, London',
  'Nottingham, UK',
  'Canberra, AU',
];

export const FOUNDING_ROSTER = [
  {
    slotId: 'ashutosh-thaker',
    displayName: 'Ashutosh Thaker',
    city: 'Briarcliff Manor, NY',
    defaultRace: 'Pocantico Hills Marathon (Sat, Nov 13)',
    defaultDistance: 'marathon',
    defaultLevel: 'experienced',
    defaultMode: 'hybrid',
    nuffieldMember: false,
    defaultFasting: 'omad',
    note: 'Pocantico Hills Marathon • OMAD/ADF + Naya/Chipotle/Pret/Chopt defaults',
  },
  {
    slotId: 'punita-thaker',
    displayName: 'Punita Thaker',
    city: 'Briarcliff Manor, NY',
    defaultRace: 'Pocantico Hills Half Marathon (Sat, Nov 13)',
    defaultDistance: 'half',
    defaultLevel: 'casual',
    defaultMode: 'bodyweight',
    nuffieldMember: false,
    defaultFasting: '16_8',
    note: 'Rockefeller Preserve carriage trails',
  },
  {
    slotId: 'aryan-thaker',
    displayName: 'Aryan Thaker',
    city: 'Briarcliff Manor, NY',
    defaultRace: 'Pocantico Hills Half Marathon (Sat, Nov 13)',
    defaultDistance: 'half',
    defaultLevel: 'casual',
    defaultMode: 'hybrid',
    nuffieldMember: false,
    defaultFasting: 'none',
    note: 'Endurance + compound strength floor',
  },
  {
    slotId: 'aniket-thaker',
    displayName: 'Aniket Thaker',
    city: 'Briarcliff Manor, NY',
    defaultRace: 'Pocantico Hills Half Marathon (Sat, Nov 13)',
    defaultDistance: 'half',
    defaultLevel: 'casual',
    defaultMode: 'hybrid',
    nuffieldMember: false,
    defaultFasting: 'none',
    note: 'Road to Pocantico Nov 2027',
  },
  {
    slotId: 'aditya-thaker',
    displayName: 'Aditya Thaker',
    city: 'Briarcliff Manor, NY',
    defaultRace: 'Pocantico Hills Half Marathon (Sat, Nov 13)',
    defaultDistance: 'half',
    defaultLevel: 'beginner',
    defaultMode: 'bodyweight',
    nuffieldMember: false,
    defaultFasting: 'none',
    note: '1% better daily habits + bodyweight power',
  },
  {
    slotId: 'manoj-thaker',
    displayName: 'Manoj Thaker',
    city: 'London – Barbican',
    defaultRace: 'Victoria Park Half Marathon (Sun, Nov 14)',
    defaultDistance: 'half',
    defaultLevel: 'beginner',
    defaultMode: 'nuffield',
    nuffieldMember: true,
    defaultFasting: 'none',
    note: 'Nuffield Health Barbican (Jan 4, 2027) — full gym, pool & classes',
  },
  {
    slotId: 'pallavi-thaker',
    displayName: 'Pallavi Thaker',
    city: 'London – Barbican',
    defaultRace: 'Victoria Park Half Marathon (Sun, Nov 14)',
    defaultDistance: 'half',
    defaultLevel: 'beginner',
    defaultMode: 'nuffield',
    nuffieldMember: true,
    defaultFasting: 'none',
    note: 'Nuffield Health Barbican (Jan 4, 2027) — full gym, pool & classes',
  },
  {
    slotId: 'shruti-thaker',
    displayName: 'Shruti Thaker',
    city: 'London – Barbican',
    defaultRace: 'Richmond Park Half Marathon (Sun, Nov 14)',
    defaultDistance: 'half',
    defaultLevel: 'casual',
    defaultMode: 'nuffield',
    nuffieldMember: true,
    defaultFasting: '16_8',
    note: 'London Barbican crew — Richmond or Victoria Park Nov 14',
  },
  {
    slotId: 'ana-bagga',
    displayName: 'Ana Bagga',
    city: 'Kings Langley, London',
    defaultRace: 'Victoria Park Half Marathon (Sun, Nov 14)',
    defaultDistance: 'half',
    defaultLevel: 'casual',
    defaultMode: 'bodyweight',
    nuffieldMember: false,
    defaultFasting: '16_8',
    note: 'Kings Langley & Grand Union Canal runs',
  },
  {
    slotId: 'gautam-bagga',
    displayName: 'Gautam Bagga',
    city: 'Kings Langley, London',
    defaultRace: 'Richmond Park Half Marathon (Sun, Nov 14)',
    defaultDistance: 'half',
    defaultLevel: 'casual',
    defaultMode: 'gym',
    nuffieldMember: false,
    defaultFasting: '16_8',
    note: 'Kings Langley strength & endurance crew',
  },
];

export const FASTING_PROTOCOLS = [
  {
    id: 'none',
    label: '12:12 Basic Overnight',
    hoursFast: 12,
    summary: 'Simple 8pm–8am kitchen close. Great default for parents & teens.',
    coachTip: 'No late-night fridge raids after 8:30pm — drink herbal tea and sleep well.',
  },
  {
    id: '16_8',
    label: '16:8 Daily Window',
    hoursFast: 16,
    summary: 'Eat between 12pm–8pm; black coffee, tea & water in the morning.',
    coachTip: 'Delay first meal to noon with coffee + electrolytes; close kitchen cleanly at 8pm.',
  },
  {
    id: '18_6',
    label: '18:6 Lean Window',
    hoursFast: 18,
    summary: 'Two high-protein veg meals between 1pm–7pm.',
    coachTip: 'Hit 45g veg protein at lunch so walking in at 6:30pm feels calm, not starving.',
  },
  {
    id: 'omad',
    label: 'OMAD (1 Meal a Day)',
    hoursFast: 23,
    summary: 'One intentional high-protein veg feast per day (23:1) — ideal for busy office & client-dinner days.',
    coachTip: '4pm black coffee + sparkling water + electrolytes keeps hunger flat until your intentional dinner!',
  },
  {
    id: 'adf',
    label: 'ADF (Fast 1 Day / Eat Next)',
    hoursFast: 36,
    summary: 'Alternate-Day Fasting: full zero-cal fast day (water, coffee, salt), eat normally next day.',
    coachTip: 'On Fast Days, schedule your 4pm coffee + 8:30pm tea guardrails and keep workouts gentle Zone 2!',
  },
];

export const DEFAULT_STRUGGLE_WINDOWS = [
  {
    id: 'prep-4pm',
    pingTime: '16:00',
    trapTime: '18:30',
    title: '6:30 PM Walk-In-The-Door Trap',
    preAction: '4:00 PM Ping: Drink a coffee/tea + sparkling water now & pick your default dinner so you never wolf down food walking through the door.',
    inMomentCue: 'Walking in at 6:30 PM: Drink 500ml water FIRST, sit down for your pre-decided veg protein meal — zero standing-up grazing.',
    enabled: true,
  },
  {
    id: 'fridge-9pm',
    pingTime: '20:30',
    trapTime: '21:00',
    title: '9:00 PM Fridge Raid Trap',
    preAction: '8:30 PM Ping: Kitchen closes in 30 mins! Brush teeth early, pour hot herbal tea or sparkling water — protect tomorrow’s fasting streak.',
    inMomentCue: '9:00 PM Guardrail: Craving fades in 10 minutes. Log "Survived 9pm Trap (+25 XP)" and lock in your 1% win.',
    enabled: true,
  },
  {
    id: 'lunch-rush',
    pingTime: '11:45',
    trapTime: '13:00',
    title: 'Busy Workday Lunch Default',
    preAction: '11:45 AM Ping: Tap your default Naya / Chipotle / Pret / Chopt order before hunger decides for you.',
    inMomentCue: 'Default order beats willpower every time — open the app and tap reorder.',
    enabled: true,
  },
];

export const BUILTIN_GO_TO_SPOTS = [
  {
    id: 'naya',
    placeName: 'Naya',
    cityTag: 'NYC',
    orderText: 'Salad or Half-Rice Bowl: Cauliflower + Double Falafel (or Hummus + Babaghanoush), Cucumber, Tomato, Pickled Turnips, Lebanese Slaw, Tahini on the side.',
    noEggText: '100% egg-free! Salad or Half-Rice Bowl: Cauliflower + Falafel + Double Hummus + Pickles + Tahini on side.',
    proteinGrams: 28,
    calories: 560,
    orderUrl: 'https://order.eatnaya.com/',
    containsEgg: false,
  },
  {
    id: 'chipotle',
    placeName: 'Chipotle',
    cityTag: 'NYC / London',
    orderText: 'High-Protein Veg Bowl: Light Brown Rice (or Supergreens base), Double Black Beans, Double Sofritas, Fajita Veggies, Fresh Tomato Salsa, Cheese (light), Guac.',
    noEggText: '100% egg-free! Supergreens + Half Rice, Double Black Beans, Sofritas, Fajita Veggies, Pico Salsa, Light Cheese.',
    proteinGrams: 38,
    calories: 640,
    orderUrl: 'https://www.chipotle.com/order/',
    containsEgg: false,
  },
  {
    id: 'pret',
    placeName: 'Pret A Manger',
    cityTag: 'NYC / London Barbican',
    orderText: 'Egg & Spinach Protein Pot + Super Plates Falafel/Halloumi Mezze Salad (or Soup + Boiled Egg Pot) + Black Filter Coffee.',
    noEggText: 'Halloumi & Falafel Mezze Salad + Lentil/Veggie Soup + Black Coffee (zero egg!).',
    proteinGrams: 30,
    calories: 490,
    orderUrl: 'https://www.pret.com/',
    containsEgg: true,
  },
  {
    id: 'chopt',
    placeName: 'Chopt',
    cityTag: 'NYC',
    orderText: 'Mediterranean or Mexican Caesar Salad: Romaine + Kale, Double Organic Tofu (or Crispy Chickpeas + Feta/Cotija), Avocado, Roasted Broccoli, Dressing on side (half).',
    noEggText: '100% egg-free! Kale + Romaine, Double Tofu, Chickpeas, Feta, Roasted Broccoli, Lemon-Olive Oil dressing on side.',
    proteinGrams: 32,
    calories: 530,
    orderUrl: 'https://order.choptsalad.com/',
    containsEgg: false,
  },
  {
    id: 'itsu',
    placeName: 'itsu',
    cityTag: 'London Barbican',
    orderText: 'Veggie Protein Bowl / Edamame + Crispy Tofu Rice Bowl + Miso Soup (5 min walk from Nuffield Barbican!).',
    noEggText: '100% egg-free! Tofu & Edamame Rice Bowl + Miso Soup.',
    proteinGrams: 27,
    calories: 480,
    orderUrl: 'https://www.itsu.com/menu/',
    containsEgg: false,
  },
  {
    id: 'leon',
    placeName: 'LEON',
    cityTag: 'London Barbican',
    orderText: 'Moroccan Meatball-Free / Plant-Based Superbowl + Side Edamame or Halloumi Wrap (light sauce).',
    noEggText: '100% egg-free! Plant Superbowl + Grilled Halloumi side.',
    proteinGrams: 25,
    calories: 510,
    orderUrl: 'https://leon.co/menu/',
    containsEgg: false,
  },
];

export const RACES_2027 = [
  {
    id: 'pocantico-hills',
    cityHub: 'Briarcliff Manor, NY',
    name: 'Pocantico Hills Marathon & Half',
    date: 'Sat, Nov 13, 2027',
    status: 'Confirmed',
    distances: 'Marathon (26.2 mi) & Half (13.1 mi)',
    terrain: 'Rockefeller Preserve carriage roads',
    highlight: "Ash's anchor race! Single loop, zero traffic, walk-friendly generous cutoffs.",
    url: 'https://www.pocanticohillsmarathon.com/',
  },
  {
    id: 'richmond-park-half',
    cityHub: 'London – Barbican',
    name: 'RunThrough Richmond Park Half',
    date: 'Sun, Nov 14, 2027',
    status: 'Confirmed',
    distances: 'Half Marathon & 10K',
    terrain: 'Undulating parkland trails',
    highlight: 'Same weekend as Pocantico Hills — closest match to Rockefeller rolling trails.',
    url: 'https://www.runthrough.co.uk/event/richmond-park-half-marathon-november-2027',
  },
  {
    id: 'victoria-park-half',
    cityHub: 'London – Barbican',
    name: 'OneRace Victoria Park Half',
    date: 'Sun, Nov 14, 2027',
    status: 'Confirmed',
    distances: 'Half Marathon, 10 Mile & 10K',
    terrain: 'Flat East London tarmac',
    highlight: '~20 mins from Barbican! Flat, traffic-free, ideal for first-time half marathoners.',
    url: 'https://onerace.events/events/london-victoria-half-marathon-10-mile-10k-november',
  },
  {
    id: 'battersea-park-half',
    cityHub: 'Kings Langley, London',
    name: 'RunThrough Battersea Park Half',
    date: 'Sat, Nov 20, 2027',
    status: 'Confirmed',
    distances: 'Half Marathon, 10K & 5K',
    terrain: 'Totally flat park loop',
    highlight: '1 week after Pocantico; accessible for mixed family distances (5K / 10K / Half).',
    url: 'https://www.runthrough.co.uk/event/battersea-park-5k-10k-half-marathon-november-2027',
  },
  {
    id: 'nottingham-morun',
    cityHub: 'Nottingham, UK',
    name: 'Nottingham MoRun Half Marathon',
    date: '~Sat, Nov 6, 2027',
    status: 'Estimated',
    distances: 'Half, 10K, 5K & 1.5K Kids',
    terrain: 'Park & city paths',
    highlight: 'Festive community run with 3-hr half cutoff & kids race.',
    url: 'https://www.mo-running.com/nottingham',
  },
  {
    id: 'gainsborough-half',
    cityHub: 'Nottingham, UK',
    name: 'RunThrough Gainsborough Half',
    date: 'Sun, Nov 7, 2027',
    status: 'Confirmed',
    distances: 'Half Marathon & 10K',
    terrain: 'Flat airfield tarmac (~45m from Nottingham)',
    highlight: 'Confirmed early-November flat course.',
    url: 'https://www.runthrough.co.uk/cities/nottingham-running-events',
  },
  {
    id: 'run-canberra',
    cityHub: 'Canberra, AU',
    name: 'The Canberra Times Run Canberra',
    date: 'Early Nov 2027 (TBA)',
    status: 'TBA',
    distances: 'Half, 10K, 5K & Kids Dash',
    terrain: 'Lake Burley Griffin road course',
    highlight: 'Flagship Canberra November road Half Marathon for all family speeds.',
    url: 'https://solemotive.com/pages/our-events',
  },
  {
    id: 'stromlo-festival',
    cityHub: 'Canberra, AU',
    name: 'Stromlo Running Festival',
    date: '~Nov 13–14, 2027',
    status: 'Estimated',
    distances: '5K, 10K, 15K, 30K, 42.2K + Kids',
    terrain: 'Stromlo Forest Park trails',
    highlight: 'Same weekend as Pocantico Hills! Scenic trail vibe (15K or 30K).',
    url: 'https://stromlorunningfestival.com.au/',
  },
];

export const QUEST_MILESTONES = [
  { miles: 0, label: 'Briarcliff Manor', region: 'NY Start' },
  { miles: 300, label: 'Rockefeller Loop', region: 'Hudson Valley' },
  { miles: 750, label: 'London Barbican', region: 'Nuffield Hub' },
  { miles: 1050, label: 'Kings Langley', region: 'Canal Trail' },
  { miles: 1400, label: 'Nottingham', region: 'Sherwood Stop' },
  { miles: 2027, label: 'Canberra Finish', region: '2027 Summit' },
];

export const SIMPLE_HOME_STAPLES = [
  {
    id: 'moong-chilla',
    name: 'Moong Dal & Paneer Chilla',
    prepMin: 12,
    protein: 28,
    calories: 400,
    containsEgg: false,
    simple: true,
    steps: 'Blend soaked yellow moong dal + ginger → crisp on tawa → stuff with 80g grated paneer + dahi.',
  },
  {
    id: 'egg-bhurji-wrap',
    name: 'Masala Egg & Spinach Roti Wrap',
    prepMin: 8,
    protein: 26,
    calories: 390,
    containsEgg: true,
    simple: true,
    steps: 'Scramble 3 eggs with spinach, onion & cumin → roll into warm whole-wheat roti.',
  },
  {
    id: 'greek-yogurt-bowl',
    name: 'Greek Yogurt + Chia + Banana Bowl',
    prepMin: 3,
    protein: 25,
    calories: 340,
    containsEgg: false,
    simple: true,
    steps: '200g 0% Greek yogurt + 1 tbsp chia + sliced banana + almonds + pinch cardamom. Zero cooking.',
  },
  {
    id: 'dal-soya-bowl',
    name: 'Home Dal + Soya Chunk Protein Boost',
    prepMin: 15,
    protein: 35,
    calories: 480,
    containsEgg: false,
    simple: false,
    steps: 'Boil 45g soya chunks, toss in garlic-jeera tadka, stir straight into regular home dal + rice.',
  },
  {
    id: 'paneer-airfry',
    name: '10-Min Air-Fryer Paneer Tikka Bowl',
    prepMin: 10,
    protein: 31,
    calories: 440,
    containsEgg: false,
    simple: true,
    steps: 'Toss 120g paneer + peppers in yogurt & tikka spice → air-fry 9 min → serve with salad/quinoa.',
  },
  {
    id: 'recovery-shake',
    name: 'Cottage Cheese / Whey 60-Sec Shake',
    prepMin: 2,
    protein: 34,
    calories: 330,
    containsEgg: false,
    simple: false,
    steps: 'Blend 1 scoop whey/pea isolate + 100g cottage cheese + milk + berries + pinch salt.',
  },
];

export const EXERCISES = [
  { id: 'bw-squat', cat: 'bodyweight', name: 'Chair / Air Squats', reps: '3 × 12', easy: 'Tap chair every rep', strong: '3-sec slow lower' },
  { id: 'bw-pushup', cat: 'bodyweight', name: 'Incline / Floor Push-Ups', reps: '3 × 10', easy: 'Hands on kitchen counter', strong: 'Full floor push-up' },
  { id: 'bw-bridge', cat: 'bodyweight', name: 'Glute Bridges', reps: '3 × 15', easy: 'Both legs, 2s squeeze', strong: 'Single-leg (10/side)' },
  { id: 'bw-lunge', cat: 'bodyweight', name: 'Supported Reverse Lunges', reps: '3 × 8/leg', easy: 'Hold wall or chair', strong: 'Add knee drive' },
  { id: 'bw-calf', cat: 'bodyweight', name: 'Slow Calf Raises', reps: '3 × 15', easy: 'Two feet on floor', strong: 'Single-leg on stair' },
  { id: 'bw-plank', cat: 'bodyweight', name: 'Plank or Bird-Dog', reps: '3 × 35s', easy: 'Kneeling Bird-Dog', strong: 'Forearm plank + taps' },
  { id: 'nuff-machines', cat: 'nuffield', name: 'Nuffield Barbican 4-Machine Floor', reps: '30 min', easy: 'Leg Press → Chest Press → Seated Row → Lat Pulldown (2×12)', strong: '3×10 progressive weight' },
  { id: 'nuff-swim', cat: 'nuffield', name: 'Nuffield Pool Swim / Aqua-Walk', reps: '25 min', easy: 'Brisk water walking + gentle laps', strong: 'Continuous freestyle intervals' },
  { id: 'nuff-treadmill', cat: 'nuffield', name: 'Treadmill Incline Walk-Jog', reps: '25–35 min', easy: '3m brisk walk (2% incline) / 1m easy jog × 6', strong: 'Continuous Zone 2 run' },
  { id: 'nuff-sauna', cat: 'nuffield', name: 'Yoga/Pilates Class + Sauna Reset', reps: '45m + 10m', easy: 'Gentle Stretch/Pilates + warm shower', strong: 'Vinyasa + 10m sauna + electrolytes' },
  { id: 'gym-goblet', cat: 'gym', name: 'Goblet Squat / Leg Press', reps: '3 × 10', easy: 'Light Leg Press', strong: '16–20kg Goblet Squat' },
  { id: 'gym-rdl', cat: 'gym', name: 'Dumbbell Romanian Deadlift', reps: '3 × 10', easy: 'Light 5kg dumbbells', strong: 'Single-leg RDL' },
  { id: 'gym-row', cat: 'gym', name: 'Seated Cable Row & Pulldown', reps: '3 × 12', easy: 'Light controlled squeeze', strong: 'Pause 1s at chest' },
  { id: 'gym-stepup', cat: 'gym', name: 'Hill Dumbbell Step-Ups', reps: '3 × 8/leg', easy: 'Low step, bodyweight', strong: 'Knee-high box + dumbbells' },
];

export const DEFAULT_WEEK_DAYS = [
  { day: 'Mon', move: 'Strength Floor', fasting: '16:8', eventFlag: 'Normal Day' },
  { day: 'Tue', move: 'Easy Run / Walk', fasting: 'OMAD (1 Meal)', eventFlag: 'Normal Day' },
  { day: 'Wed', move: 'Nuffield / Mobility', fasting: 'ADF Fast Day', eventFlag: 'Busy Office' },
  { day: 'Thu', move: 'Strength Floor', fasting: 'OMAD (1 Meal)', eventFlag: 'Evening Client Dinner' },
  { day: 'Fri', move: 'Easy Walk / Rest', fasting: '16:8', eventFlag: 'Normal Day' },
  { day: 'Sat', move: 'Weekend Long Run', fasting: 'Normal (Fuel Run)', eventFlag: 'Family Morning' },
  { day: 'Sun', move: 'Active Recovery', fasting: '16:8', eventFlag: 'Week-Ahead Sketch' },
];

export function analyzeRestaurantMenu(menuText, cuisine, includeEggs) {
  const lower = (menuText || '').toLowerCase();
  const picks = [];
  const swaps = [];
  const avoid = ['Bottomless bread basket / chips before entrees', 'Creamy heavy sauces & sugary cocktails on an empty stomach'];

  // Smart keyword scan if the user pasted real menu lines!
  const lines = (menuText || '')
    .split(/\n|,|;/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);

  const vegProteinKeywords = [
    'paneer', 'tofu', 'halloumi', 'burrata', 'ricotta', 'feta', 'lentil', 'dal', 'chickpea',
    'hummus', 'falafel', 'edamame', 'black bean', 'bean', 'quinoa', 'tempeh', 'sofritas',
    'mozzarella', 'goat cheese', 'cottage cheese', 'greek yogurt', 'yogurt',
    ...(includeEggs ? ['egg', 'omelet', 'omelette', 'shakshuka', 'frittata', 'poached'] : []),
  ];
  const meatKeywords = ['chicken', 'beef', 'steak', 'pork', 'bacon', 'salmon', 'tuna', 'shrimp', 'prawn', 'lamb', 'duck', 'turkey', 'veal', 'fish', 'ham', 'sausage', 'prosciutto', 'pepperoni'];

  // Whole-word matching (with plurals), so "champagne" is not ham and "eggplant" is not egg.
  const hasWord = (text, k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es)?\\b`, 'i').test(text);

  for (const line of lines) {
    const l = line.toLowerCase();
    const hasMeat = meatKeywords.some((k) => hasWord(l, k));
    const hasVegProtein = vegProteinKeywords.some((k) => hasWord(l, k));
    if (!hasMeat && hasVegProtein) {
      picks.push(`Menu Match: "${line}" — strong vegetarian protein choice!`);
    }
  }

  if (picks.length === 0) {
    const byCuisine = {
      italian: [
        'Burrata or Caprese + Grilled Vegetables + Side of Cannellini Beans/Lentils (ask for extra olive oil on side).',
        'Whole-wheat or lentil pasta / risotto shared as half portion alongside a large arugula & parmesan salad.',
      ],
      steakhouse: [
        'Ask the waiter for a Grilled Vegetable + Portobello / Halloumi / Ricotta Plate + Side of Sautéed Spinach & Roasted Asparagus.',
        includeEggs
          ? 'Wedge/Caesar salad (no bacon, dressing on side) + poached egg or burrata starter.'
          : 'Heirloom tomato & burrata starter + double roasted broccoli & baked potato (butter on side).',
      ],
      indian: [
        'Tandoori Paneer Tikka + Yellow Dal Tadka (ask for light ghee/cream) + Kachumber Salad + 1 Tandoori Roti.',
        'Chana Masala + Palak Paneer (share rice; skip garlic naan overload & fried samosas).',
      ],
      mediterranean: [
        'Grilled Halloumi or Falafel Platter + Hummus + Greek Salad + Roasted Cauliflower (pita on side).',
        'Lentil Soup + Mezze Trio (Babaghanoush, Tzatziki, Tabouli) + Double Chickpeas.',
      ],
      mexican: [
        'Veggie Fajitas (hold excess oil) + Double Black Beans + Guacamole + Salsa Verde (corn tortillas or bowl).',
        'Sofritas/Tofu Salad Bowl + Pico de Gallo + Light Cotija Cheese.',
      ],
      asian: [
        'Steamed Edamame starter + Agedashi or Grilled Tofu + Stir-Fried Bok Choy/Broccoli + Steamed Rice (sauce on side).',
        'Miso Soup + Avocado/Cucumber Rolls + Seaweed Salad + Extra Tofu.',
      ],
    };
    picks.push(...(byCuisine[cuisine] || byCuisine.mediterranean));
  }

  swaps.push('Drink 1 large sparkling water with lime the moment you sit down (cuts impulse snacking by 50%).');
  swaps.push('Eat the salad / veg protein starter FIRST before touching carbs — blunts glucose spike and keeps energy steady.');
  if (lower.includes('dinner') || lower.includes('client') || !menuText) {
    swaps.push('Client Dinner Rule: Use OMAD or a light 30g veg protein lunch earlier so you enjoy dinner guilt-free and stay on track!');
  }

  return { picks: picks.slice(0, 4), swaps, avoid };
}

// RFC 5545 TEXT escaping: backslash, semicolon, comma and newlines.
export function escapeIcsText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

// RFC 5545 line folding: no line longer than 75 octets; continuation lines start with a space.
export function foldIcsLine(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines lose one octet to the leading space
    if (currentBytes + b > limit) {
      parts.push(current);
      current = '';
      currentBytes = 0;
    }
    current += ch;
    currentBytes += b;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

function formatIcsUtcStamp(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

const ICS_TEXT_PROPS = ['SUMMARY:', 'DESCRIPTION:', 'LOCATION:'];

export function buildCalendarIcs({ displayName, weekDays, struggleWindows, targetRace, parkrunInfo, now = new Date() }) {
  const monday = new Date(now);
  const diffToMon = (now.getDay() + 6) % 7;
  monday.setDate(now.getDate() - diffToMon);

  // Local "floating" time. setHours normalises overflow, so 20:55 + 10 min becomes 21:05
  // (previously this produced an invalid "2065").
  const fmtDate = (base, hh, mm) => {
    const d = new Date(base);
    d.setHours(hh, mm, 0, 0);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${day}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
  };

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Family Fun Runners//Calendar As Coach//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Family Fun Runners — Calendar Coach & parkrun',
  ];

  // 1. Weekly sketched days (workouts + fasting + client dinner plan)
  weekDays.forEach((dObj, idx) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + idx);
    const isClientDinner = dObj.eventFlag === 'Evening Client Dinner';
    lines.push(
      'BEGIN:VEVENT',
      `UID:thaker-day-${idx}-${dt.toISOString().slice(0, 10)}@thakerrunclub`,
      `DTSTART:${fmtDate(dt, 7, 30)}`,
      `DTEND:${fmtDate(dt, 8, 15)}`,
      `SUMMARY:${dObj.move} | Fasting: ${dObj.fasting}${isClientDinner ? ' (Client Dinner Plan!)' : ''}`,
      `DESCRIPTION:${displayName} — Health Floor toward ${targetRace}. ${isClientDinner ? 'Client dinner tonight: 4pm coffee, sparkling water first, veg protein + greens first.' : 'Keep it simple — 1% better today!'}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT10M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Time for your Health Floor: ${dObj.move}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  // 2. Recurring Saturday Local parkrun Event
  const satDate = new Date(monday);
  satDate.setDate(monday.getDate() + 5);
  const pr = parkrunInfo?.events?.[0];
  const prHour = parkrunInfo?.startHour ?? 9;
  const prMin = parkrunInfo?.startMin ?? 0;
  if (pr) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:thaker-parkrun-${satDate.toISOString().slice(0, 10)}@thakerrunclub`,
      `DTSTART:${fmtDate(satDate, prHour, prMin)}`,
      `DTEND:${fmtDate(satDate, prHour + 1, prMin)}`,
      'RRULE:FREQ=WEEKLY;BYDAY=SA;COUNT=24',
      `SUMMARY:🌳 ${pr.name} (Free 5K + Coffee!)`,
      `LOCATION:${pr.location}`,
      `DESCRIPTION:Walk, jog or run at your pace! Remember your parkrun barcode. Post-run coffee: ${pr.coffee}. Register: ${parkrunInfo.registerUrl}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT45M',
      'ACTION:DISPLAY',
      `DESCRIPTION:parkrun in 45 mins at ${pr.name} — grab your barcode & trainers!`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  // 3. Night-Before 9:00 PM "Lay Out Clothes" Calendar Coach Event
  lines.push(
    'BEGIN:VEVENT',
    `UID:thaker-night-before-prep@thakerrunclub`,
    `DTSTART:${fmtDate(now, 21, 0)}`,
    `DTEND:${fmtDate(now, 21, 10)}`,
    'RRULE:FREQ=DAILY;COUNT=30',
    'SUMMARY:🥷 Coach Prep: Lay Out Tomorrow’s Clothes & Charge Earbuds',
    'DESCRIPTION:2-minute win so tomorrow morning takes zero willpower! Lay out weather-matched layers, charge earbuds, and tick off your Night-Before Ninja badge in Family Fun Runners.',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:2-min win: Lay out tomorrow’s kit & earn your Night-Before Ninja badge!',
    'END:VALARM',
    'END:VEVENT'
  );

  // 4. Sunday 6:00 PM 3-Minute Week-Ahead Sketchpad Event
  const sunDate = new Date(monday);
  sunDate.setDate(monday.getDate() + 6);
  lines.push(
    'BEGIN:VEVENT',
    `UID:thaker-sunday-sketch@thakerrunclub`,
    `DTSTART:${fmtDate(sunDate, 18, 0)}`,
    `DTEND:${fmtDate(sunDate, 18, 10)}`,
    'RRULE:FREQ=WEEKLY;BYDAY=SU;COUNT=24',
    'SUMMARY:📅 Calendar Coach: Sketch Your Week Ahead (3 Min)',
    'DESCRIPTION:Flag any evening client dinners, pick your OMAD/ADF/16:8 days, and lock in Saturday parkrun or Nuffield sessions.',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:3-min Sunday reset: Sketch your week & client dinners in Family Fun Runners!',
    'END:VALARM',
    'END:VEVENT'
  );

  // 5. Daily Struggle-Window Coach Pings (4:00 PM Coffee Prep & 8:30 PM Fridge Shield)
  (struggleWindows || DEFAULT_STRUGGLE_WINDOWS)
    .filter((w) => w.enabled !== false)
    .forEach((w, i) => {
      const [rawH, rawM] = String(w.pingTime || '16:00').split(':').map(Number);
      const hh = Number.isFinite(rawH) && rawH >= 0 && rawH <= 23 ? rawH : 16;
      const mm = Number.isFinite(rawM) && rawM >= 0 && rawM <= 59 ? rawM : 0;
      lines.push(
        'BEGIN:VEVENT',
        `UID:thaker-coach-ping-${w.id || i}@thakerrunclub`,
        `DTSTART:${fmtDate(now, hh, mm)}`,
        `DTEND:${fmtDate(now, hh, mm + 10)}`,
        'RRULE:FREQ=DAILY;COUNT=30',
        `SUMMARY:Coach Ping: ${w.title}`,
        `DESCRIPTION:${w.preAction}`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${w.preAction}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

  lines.push('END:VCALENDAR');

  const dtstamp = `DTSTAMP:${formatIcsUtcStamp(now)}`;
  const out = [];
  for (const line of lines) {
    const prop = ICS_TEXT_PROPS.find((p) => line.startsWith(p));
    out.push(prop ? `${prop}${escapeIcsText(line.slice(prop.length))}` : line);
    if (line === 'BEGIN:VEVENT') out.push(dtstamp); // DTSTAMP is required in every VEVENT
  }
  return `${out.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function getTodayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function daysUntil(isoDate) {
  const target = new Date(`${isoDate}T08:00:00`);
  const diff = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function getActiveCoachMoment(struggleWindows, fastingProtocol) {
  const hour = new Date().getHours();
  const list = struggleWindows?.length ? struggleWindows : DEFAULT_STRUGGLE_WINDOWS;
  if (hour >= 15 && hour < 18) {
    return {
      badge: '4:00 PM Pre-Arrival Prep',
      headline: 'Prep now so 6:30 PM feels effortless',
      message: list[0]?.preAction || DEFAULT_STRUGGLE_WINDOWS[0].preAction,
      winLabel: 'Had 4pm Coffee & Locked Dinner (+25 XP)',
    };
  }
  if (hour >= 18 && hour < 20) {
    return {
      badge: '6:30 PM Walk-In-The-Door Guardrail',
      headline: 'Water first — sit down for your default meal',
      message: list[0]?.inMomentCue || DEFAULT_STRUGGLE_WINDOWS[0].inMomentCue,
      winLabel: 'Beat 6:30 PM Walk-In Trap (+25 XP)',
    };
  }
  if (hour >= 20 || hour < 5) {
    return {
      badge: '9:00 PM Fridge-Raid Shield',
      headline: 'Kitchen closed — protect your fasting streak',
      message: list[1]?.preAction || DEFAULT_STRUGGLE_WINDOWS[1].preAction,
      winLabel: 'Survived 9pm Fridge Raid (+30 XP)',
    };
  }
  if (fastingProtocol === 'omad' || fastingProtocol === 'adf') {
    return {
      badge: fastingProtocol === 'adf' ? 'Alternate-Day Fast Coach' : 'OMAD Focus Window',
      headline: 'Ride the morning clarity — water, black coffee & salt',
      message: 'Automate your afternoon: pick your single intentional meal or Naya/Chipotle/Pret/Chopt default now so willpower is never tested.',
      winLabel: 'Held Morning Fast Clean (+25 XP)',
    };
  }
  return {
    badge: '1% Better Health Floor',
    headline: 'Keep today ridiculously simple',
    message: 'Just hit your 3 basics today: 20 mins movement, 10–15 mins strength, and your veg protein default. Consistency beats intensity.',
    winLabel: 'Checked In With Coach (+15 XP)',
  };
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/**
 * Pull a calendar date out of free text like "Sat, Nov 13, 2027", "~Nov 13–14, 2027"
 * or "Pocantico Hills Marathon (Sat, Nov 13)". With no year, picks the next
 * occurrence on or after `todayIso`. Returns "YYYY-MM-DD" or null.
 */
export function parseRaceDate(text, todayIso = getTodayIsoDate()) {
  const m = String(text || '').match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?!\d)(?:\s*[–-]\s*\d{1,2})?(?:,?\s*(\d{4}))?/i
  );
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1;
  const day = Number(m[2]);
  if (month < 1 || day < 1 || day > 31) return null;
  const pad = (n) => String(n).padStart(2, '0');
  const make = (y) => {
    const d = new Date(y, month - 1, day);
    return d.getMonth() === month - 1 ? `${y}-${pad(month)}-${pad(day)}` : null; // rejects Feb 30 etc.
  };
  if (m[3]) return make(Number(m[3]));
  const thisYear = Number(String(todayIso).slice(0, 4));
  const candidate = make(thisYear);
  if (candidate && candidate >= todayIso) return candidate;
  return make(thisYear + 1);
}

/**
 * Work out which race a member is counting down to from their profile's targetRace text.
 * Uses a date written in the text first, then a matching entry in `races`.
 * Returns { name, isoDate } or null when no date can be found.
 */
export function resolveTargetRace(targetRace, races = RACES_2027, todayIso = getTodayIsoDate()) {
  const text = String(targetRace || '').trim();
  if (!text) return null;
  const name = text.replace(/\s*\(.*\)\s*$/, '').trim() || text;
  const fromText = parseRaceDate(text, todayIso);
  if (fromText) return { name, isoDate: fromText };
  const lower = name.toLowerCase();
  const match = (races || []).find((r) => {
    const rn = String(r.name || '').toLowerCase();
    return rn && (lower.includes(rn) || rn.includes(lower));
  });
  const iso = match ? parseRaceDate(match.date, todayIso) : null;
  return iso ? { name: match.name, isoDate: iso } : null;
}
