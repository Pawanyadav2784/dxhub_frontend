// DXHUB Product Categories & Subcategories Registry

export const CATEGORIES_DATA = [
  {
    id: "mobiles",
    name: "Mobiles",
    slug: "mobiles",
    icon: "FaMobileAlt",
    image: "/categories/mobiles.png",
    subcategories: ["Feature Phones", "Landline Phones", "Smart Phones"]
  },
  {
    id: "speaker",
    name: "Speaker",
    slug: "speaker",
    icon: "FaVolumeUp",
    image: "/categories/speaker.png",
    subcategories: [
      "Portable Speaker",
      "Party Speaker",
      "Tower Speaker",
      "Sound Bar / Home Theatre",
      "Multimedia Speaker"
    ]
  },
  {
    id: "audio",
    name: "Audio",
    slug: "audio",
    icon: "FaHeadphones",
    image: "/categories/audio.png",
    subcategories: ["Tws / Buds", "Neckband", "Headphone", "Wire earphone"]
  },
  {
    id: "chargers-and-adaptors",
    name: "Chargers and adaptors",
    slug: "chargers-and-adaptors",
    icon: "FaPlug",
    image: "/categories/chargers.png",
    subcategories: ["Fast Chargers", "Car Chargers", "Wireless Adaptors"]
  },
  {
    id: "data-cable",
    name: "Data cable",
    slug: "data-cable",
    icon: "FaUsb",
    image: "/categories/datacable.png",
    subcategories: ["Type C Cable", "Micro USB Cable", "Lightning Cable"]
  },
  {
    id: "power-bank",
    name: "Power bank",
    slug: "power-bank",
    icon: "FaBatteryFull",
    image: "/categories/powerbank.png",
    subcategories: ["10000mAh", "20000mAh", "Fast Charging Power Bank"]
  },
  {
    id: "smart-watch",
    name: "Smart Watch",
    slug: "smart-watch",
    icon: "FaClock",
    image: "/categories/smartwatch.png",
    subcategories: ["Calling Smartwatch", "Sports Watch", "Fitness Band"]
  },
  {
    id: "mobile-accessories",
    name: "Mobile Accessories",
    slug: "mobile-accessories",
    icon: "FaMobile",
    image: "/categories/accessories.png",
    subcategories: ["Mobile stand", "Selfie stick", "Blogger Mic", "Cooling pad"]
  },
  {
    id: "home-appliances",
    name: "Home appliances",
    slug: "home-appliances",
    icon: "FaTv",
    image: "/categories/appliances.png",
    subcategories: [
      "LED Tv",
      "Washing Machine",
      "Air Conditioner",
      "Water cooler",
      "Water Heater",
      "Irons"
    ]
  },
  {
    id: "it-accessories",
    name: "IT Accessories",
    slug: "it-accessories",
    icon: "FaLaptop",
    image: "/categories/it.png",
    subcategories: ["Keyboard", "Mouse", "Laptop stand"]
  },
  {
    id: "office-supply",
    name: "Office Supply",
    slug: "office-supply",
    icon: "FaPrint",
    image: "/categories/office.png",
    subcategories: ["Photocopier Paper", "Tissue Paper", "Cleaning items"]
  }
];

export const getAllCategories = () => CATEGORIES_DATA;

export const getCategoryBySlug = (slug) =>
  CATEGORIES_DATA.find((cat) => cat.slug === slug || cat.name.toLowerCase() === slug.toLowerCase());

// Category-specific Brand / Manufacturer, Warranty, and Spec presets for DXHUB Add/Edit Product
export const CATEGORY_TECH_PROFILES = {
  mobiles: {
    brands: ['DXHUB', 'Samsung', 'Redmi / Xiaomi', 'Realme', 'Vivo', 'Oppo', 'OnePlus', 'Motorola', 'Nokia', 'Lava', 'Apple'],
    namePlaceholder: 'e.g. Samsung Galaxy M35 5G (8GB RAM, 128GB Storage)',
    brandPlaceholder: 'e.g. Samsung, Redmi, Realme, Vivo, Nokia',
    specPlaceholder: 'e.g. 8GB RAM, 128GB Storage, 5000mAh Battery, 50MP Camera',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Seller Warranty', '1 Year Replacement Warranty'],
    quickSpecs: ['5G Enabled', '4G VoLTE', 'Dual SIM', '8GB RAM / 128GB', '5000mAh Battery', 'Fast Charging']
  },
  'data-cable': {
    brands: ['DXHUB', 'boAt', 'Portronics', 'Ambrane', 'Mi / Xiaomi', 'Samsung', 'Realme', 'OnePlus', 'Anker', 'PTron'],
    namePlaceholder: 'e.g. DXHUB 65W Braided USB Type-C Fast Charging Cable (1.2m)',
    brandPlaceholder: 'e.g. DXHUB, boAt, Portronics, Ambrane, Mi',
    specPlaceholder: 'e.g. 65W Fast Charge, 480Mbps Data Sync, 1.2m Braided Nylon, Type-C',
    warrantyPlaceholder: 'e.g. 6 Months Replacement Warranty',
    quickWarranties: ['6 Months Replacement Warranty', '1 Year Brand Warranty', '3 Months Warranty'],
    quickSpecs: ['Type-C to Type-C', 'USB-A to Type-C', 'Lightning Cable', '65W PD Fast Charge', '1.2m Braided Nylon', '480Mbps Data Sync']
  },
  'chargers-and-adaptors': {
    brands: ['DXHUB', 'Samsung', 'Mi / Xiaomi', 'Realme', 'OnePlus', 'Portronics', 'Ambrane', 'boAt', 'Apple', 'Anker'],
    namePlaceholder: 'e.g. 33W Super Fast GaN Charger with Type-C Cable',
    brandPlaceholder: 'e.g. DXHUB, Samsung, Mi, Portronics, Ambrane',
    specPlaceholder: 'e.g. 33W PD + QC 3.0, BIS Certified, Surge Protection, USB-A + Type-C',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Replacement Warranty', '3 Months Warranty'],
    quickSpecs: ['20W PD Fast Charge', '33W Super Fast Charge', '65W GaN Dual Port', 'BIS Certified', 'Over-Voltage Protection']
  },
  audio: {
    brands: ['DXHUB', 'boAt', 'Noise', 'Realme', 'OnePlus', 'JBL', 'Boult', 'Portronics', 'PTron', 'Mivi'],
    namePlaceholder: 'e.g. boAt Airdopes 141 True Wireless Earbuds',
    brandPlaceholder: 'e.g. DXHUB, boAt, Noise, Realme, OnePlus',
    specPlaceholder: 'e.g. Bluetooth 5.3, 42H Playback, ASAP Charge, IPX4 Sweatproof',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Warranty', '3 Months Warranty'],
    quickSpecs: ['Bluetooth 5.3', '40H+ Playback', 'ANC / ENC Mic', 'Type-C Fast Charge', 'IPX4 Water Resistant']
  },
  speaker: {
    brands: ['DXHUB', 'boAt', 'JBL', 'Zebronics', 'Portronics', 'Mivi', 'Hammer', 'Intex'],
    namePlaceholder: 'e.g. DXHUB 20W Portable RGB Bluetooth Party Speaker',
    brandPlaceholder: 'e.g. DXHUB, boAt, JBL, Zebronics, Portronics',
    specPlaceholder: 'e.g. 20W Stereo Bass, 12H Battery, Bluetooth 5.3, TWS / AUX / USB',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Warranty', '3 Months Warranty'],
    quickSpecs: ['10W / 20W HD Sound', 'Bluetooth 5.3', 'TWS Dual Pairing', 'RGB Party Lights', '12H Battery Backup']
  },
  'power-bank': {
    brands: ['DXHUB', 'Mi / Xiaomi', 'Ambrane', 'Portronics', 'Realme', 'Syska', 'URBN', 'Anker', 'boAt'],
    namePlaceholder: 'e.g. DXHUB 20000mAh 22.5W Fast Charging Power Bank',
    brandPlaceholder: 'e.g. DXHUB, Mi, Ambrane, Portronics, Realme',
    specPlaceholder: 'e.g. 20000mAh Li-Polymer, 22.5W PD Fast Charge, Dual USB + Type-C',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Replacement Warranty', '3 Months Warranty'],
    quickSpecs: ['10000mAh Capacity', '20000mAh Capacity', '22.5W Two-Way PD', 'Li-Polymer Battery', 'Dual USB + Type-C']
  },
  'smart-watch': {
    brands: ['DXHUB', 'Noise', 'boAt', 'Fire-Boltt', 'Fastrack', 'Realme', 'Amazfit', 'Samsung'],
    namePlaceholder: 'e.g. DXHUB Pulse 1.43" AMOLED Bluetooth Calling Smartwatch',
    brandPlaceholder: 'e.g. DXHUB, Noise, boAt, Fire-Boltt, Fastrack',
    specPlaceholder: 'e.g. 1.43" AMOLED Display, BT Calling, SpO2 Monitor, 7 Days Battery',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Warranty'],
    quickSpecs: ['AMOLED Display', 'Bluetooth Calling', 'SpO2 & Heart Rate', 'IP68 Waterproof', '7 Days Battery']
  },
  'mobile-accessories': {
    brands: ['DXHUB', 'Portronics', 'Ambrane', 'boAt', 'Tukzer', 'Stuffcool', 'Spigen', 'Zebronics'],
    namePlaceholder: 'e.g. 360° Foldable Alloy Mobile Stand / Wireless Collar Mic',
    brandPlaceholder: 'e.g. DXHUB, Portronics, Ambrane, Tukzer, Zebronics',
    specPlaceholder: 'e.g. Aluminium Alloy, 360° Rotation, Universal Phone Fit (4"-7")',
    warrantyPlaceholder: 'e.g. 6 Months Warranty',
    quickWarranties: ['6 Months Warranty', '1 Year Brand Warranty', 'No Warranty'],
    quickSpecs: ['360° Adjustable', 'CNC Metal Build', 'Universal Fit', 'Non-Slip Base', 'Portable Foldable']
  },
  'home-appliances': {
    brands: ['DXHUB', 'Samsung', 'LG', 'Whirlpool', 'Voltas', 'Bajaj', 'Havells', 'Crompton'],
    namePlaceholder: 'e.g. DXHUB 43" 4K Ultra HD Frameless Smart LED TV',
    brandPlaceholder: 'e.g. DXHUB, Samsung, LG, Havells, Bajaj',
    specPlaceholder: 'e.g. 4K UHD Display, 24W Dolby Audio, Dual-Band Wi-Fi, 3x HDMI',
    warrantyPlaceholder: 'e.g. 1 Year Comprehensive Warranty',
    quickWarranties: ['1 Year Comprehensive Warranty', '2 Years Brand Warranty'],
    quickSpecs: ['5-Star Energy Rating', '4K Ultra HD', 'Dolby Audio', 'Copper Winding', 'Low Power Mode']
  },
  'it-accessories': {
    brands: ['DXHUB', 'Logitech', 'HP', 'Dell', 'Portronics', 'Zebronics', 'Lenovo', 'Ant Esports'],
    namePlaceholder: 'e.g. Ergonomic Aluminium Laptop Stand + Silent Wireless Mouse',
    brandPlaceholder: 'e.g. DXHUB, Logitech, HP, Dell, Portronics',
    specPlaceholder: 'e.g. 2.4GHz Wireless + BT, 1600 DPI, USB Type-C, Windows & Mac',
    warrantyPlaceholder: 'e.g. 1 Year Brand Warranty',
    quickWarranties: ['1 Year Brand Warranty', '6 Months Warranty'],
    quickSpecs: ['2.4GHz Wireless', 'USB Plug & Play', '1600 DPI Optical', '6-Angle Alloy Stand', 'Windows & Mac Fit']
  },
  'office-supply': {
    brands: ['DXHUB', 'JK Paper', 'Casio', 'Cello', 'Oddy', 'Kores', 'Gobbler'],
    namePlaceholder: 'e.g. DXHUB Premium A4 Photocopier Paper (75 GSM • 500 Sheets)',
    brandPlaceholder: 'e.g. DXHUB, JK Paper, Casio, Cello, Oddy',
    specPlaceholder: 'e.g. A4 Size (210x297mm), 75 GSM High Brightness, 500 Sheets Pack',
    warrantyPlaceholder: 'e.g. No Warranty (Consumable)',
    quickWarranties: ['No Warranty (Consumable)', '1 Year Brand Warranty', '6 Months Warranty'],
    quickSpecs: ['A4 75 GSM', '500 Sheets / Ream', '12-Digit Display', 'Heavy Duty Metal']
  }
};

const DEFAULT_TECH_PROFILE = CATEGORY_TECH_PROFILES['data-cable'];

export const getCategoryProfile = (categoryNameOrSlug) => {
  const normalized = String(categoryNameOrSlug || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\s+/g, '-');
  return CATEGORY_TECH_PROFILES[normalized] || DEFAULT_TECH_PROFILE;
};
