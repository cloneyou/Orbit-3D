import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ============================================================================
// Constants & Simulation Parameters
// ============================================================================
const EARTH_RADIUS = 5.0;
const REAL_EARTH_RADIUS_KM = 6371.0;
const BORDERS_RADIUS = 5.016;
const LABELS_ANCHOR_RADIUS = 5.025;
const CLOUDS_RADIUS = 5.06;
const ATMOSPHERE_RADIUS = 5.28;
const SUN_RADIUS = 4.5;
const SUN_DISTANCE = 95.0;
const MOON_RADIUS = 1.35;
const MOON_DISTANCE = 26.0;
const STARFIELD_RADIUS = 250.0;
const MILKY_WAY_RADIUS = 460.0;
const BACKGROUND_STAR_COUNT = 10000;

const TEXTURE_SOURCES = {
  day: [
    'https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg',
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_atmos_2048.jpg'
  ],
  night: [
    'https://unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg'
  ],
  specular: [
    'https://unpkg.com/three-globe@2.31.1/example/img/earth-water.png',
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_specular_2048.jpg'
  ],
  bump: [
    'https://unpkg.com/three-globe@2.31.1/example/img/earth-topology.png',
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_normal_2048.jpg'
  ],
  clouds: [
    'https://unpkg.com/three-globe@2.31.1/example/img/earth-clouds.png',
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_clouds_1024.png'
  ],
  moon: [
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/moon_1024.jpg'
  ]
};

const GEOJSON_SOURCES = [
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_110m_admin_0_countries.geojson',
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson',
  'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson'
];

// ============================================================================
// Complete World Countries Dataset (English + Native Endonym, Lat/Lon, Tier)
// Includes Palestine (فلسطين) and excludes Israel
// ============================================================================
const WORLD_COUNTRIES = [
  // Middle East & West Asia
  { en: 'Palestine', local: 'فلسطين', lat: 31.95, lon: 35.23, tier: 1, highlight: true },
  { en: 'Jordan', local: 'الأردن', lat: 31.24, lon: 36.51, tier: 2 },
  { en: 'Lebanon', local: 'لبنان', lat: 33.85, lon: 35.86, tier: 2 },
  { en: 'Syria', local: 'سوريا', lat: 34.80, lon: 38.99, tier: 2 },
  { en: 'Iraq', local: 'العراق', lat: 33.22, lon: 43.68, tier: 1 },
  { en: 'Saudi Arabia', local: 'المملكة العربية السعودية', lat: 23.89, lon: 45.08, tier: 1 },
  { en: 'Yemen', local: 'اليمن', lat: 15.55, lon: 48.52, tier: 2 },
  { en: 'Oman', local: 'عُمان', lat: 21.47, lon: 55.98, tier: 2 },
  { en: 'United Arab Emirates', local: 'الإمارات العربية المتحدة', lat: 23.42, lon: 53.85, tier: 2 },
  { en: 'Qatar', local: 'قطر', lat: 25.35, lon: 51.18, tier: 3 },
  { en: 'Bahrain', local: 'البحرين', lat: 26.07, lon: 50.56, tier: 3 },
  { en: 'Kuwait', local: 'الكويت', lat: 29.31, lon: 47.48, tier: 3 },
  { en: 'Iran', local: 'ایران', lat: 32.43, lon: 53.69, tier: 1 },
  { en: 'Türkiye', local: 'Türkiye', lat: 38.96, lon: 35.24, tier: 1 },
  { en: 'Cyprus', local: 'Κύπρος · Kıbrıs', lat: 35.13, lon: 33.43, tier: 3 },
  { en: 'Georgia', local: 'საქართველო', lat: 42.32, lon: 43.36, tier: 3 },
  { en: 'Armenia', local: 'Հայաստան', lat: 40.07, lon: 45.04, tier: 3 },
  { en: 'Azerbaijan', local: 'Azərbaycan', lat: 40.14, lon: 47.58, tier: 3 },

  // South & Central Asia
  { en: 'Bangladesh', local: 'বাংলাদেশ', lat: 23.68, lon: 90.36, tier: 1 },
  { en: 'India', local: 'भारत', lat: 20.59, lon: 78.96, tier: 1 },
  { en: 'Pakistan', local: 'پاکستان', lat: 30.38, lon: 69.35, tier: 1 },
  { en: 'Afghanistan', local: 'افغانستان', lat: 33.94, lon: 67.71, tier: 2 },
  { en: 'Nepal', local: 'नेपाल', lat: 28.39, lon: 84.12, tier: 2 },
  { en: 'Bhutan', local: 'འབྲུག', lat: 27.51, lon: 90.43, tier: 3 },
  { en: 'Sri Lanka', local: 'ශ්‍රී ලංකාව', lat: 7.87, lon: 80.77, tier: 2 },
  { en: 'Maldives', local: 'ދިވެހިރާއްޖެ', lat: 3.20, lon: 73.22, tier: 3 },
  { en: 'Kazakhstan', local: 'Қазақстан', lat: 48.02, lon: 66.92, tier: 1 },
  { en: 'Uzbekistan', local: 'Oʻzbekiston', lat: 41.38, lon: 64.59, tier: 2 },
  { en: 'Turkmenistan', local: 'Türkmenistan', lat: 38.97, lon: 59.56, tier: 2 },
  { en: 'Kyrgyzstan', local: 'Кыргызстан', lat: 41.20, lon: 74.77, tier: 3 },
  { en: 'Tajikistan', local: 'Тоҷикистон', lat: 38.86, lon: 71.28, tier: 3 },

  // East & Southeast Asia
  { en: 'China', local: '中国', lat: 35.86, lon: 104.20, tier: 1 },
  { en: 'Japan', local: '日本', lat: 36.20, lon: 138.25, tier: 1 },
  { en: 'South Korea', local: '대한민국', lat: 35.91, lon: 127.77, tier: 2 },
  { en: 'North Korea', local: '조선민주주의인민공화국', lat: 40.34, lon: 127.51, tier: 2 },
  { en: 'Mongolia', local: 'Монгол Улс', lat: 46.86, lon: 103.85, tier: 1 },
  { en: 'Taiwan', local: '臺灣', lat: 23.70, lon: 120.96, tier: 3 },
  { en: 'Malaysia', local: 'Malaysia', lat: 4.21, lon: 101.98, tier: 1 },
  { en: 'Indonesia', local: 'Indonesia', lat: -0.79, lon: 113.92, tier: 1 },
  { en: 'Singapore', local: 'Singapura · 新加坡', lat: 1.35, lon: 103.82, tier: 3 },
  { en: 'Thailand', local: 'ประเทศไทย', lat: 15.87, lon: 100.99, tier: 2 },
  { en: 'Vietnam', local: 'Việt Nam', lat: 14.06, lon: 108.28, tier: 2 },
  { en: 'Philippines', local: 'Pilipinas', lat: 12.88, lon: 121.77, tier: 2 },
  { en: 'Myanmar', local: 'မြန်မာ', lat: 21.91, lon: 95.96, tier: 2 },
  { en: 'Cambodia', local: 'កម្ពុជា', lat: 12.57, lon: 104.99, tier: 3 },
  { en: 'Laos', local: 'ລາວ', lat: 19.86, lon: 102.50, tier: 3 },
  { en: 'Brunei', local: 'Negara Brunei Darussalam', lat: 4.54, lon: 114.73, tier: 3 },
  { en: 'Timor-Leste', local: 'Timór-Leste', lat: -8.87, lon: 125.73, tier: 3 },

  // Europe
  { en: 'Russia', local: 'Россия', lat: 61.52, lon: 105.32, tier: 1 },
  { en: 'Germany', local: 'Deutschland', lat: 51.17, lon: 10.45, tier: 1 },
  { en: 'France', local: 'France', lat: 46.23, lon: 2.21, tier: 1 },
  { en: 'United Kingdom', local: 'United Kingdom', lat: 55.38, lon: -3.44, tier: 1 },
  { en: 'Italy', local: 'Italia', lat: 41.87, lon: 12.57, tier: 1 },
  { en: 'Spain', local: 'España', lat: 40.46, lon: -3.75, tier: 1 },
  { en: 'Ukraine', local: 'Україна', lat: 48.38, lon: 31.17, tier: 1 },
  { en: 'Poland', local: 'Polska', lat: 51.92, lon: 19.15, tier: 2 },
  { en: 'Romania', local: 'România', lat: 45.94, lon: 24.97, tier: 2 },
  { en: 'Netherlands', local: 'Nederland', lat: 52.13, lon: 5.29, tier: 3 },
  { en: 'Belgium', local: 'België · Belgique', lat: 50.50, lon: 4.47, tier: 3 },
  { en: 'Czechia', local: 'Česko', lat: 49.82, lon: 15.47, tier: 3 },
  { en: 'Greece', local: 'Ελλάδα', lat: 39.07, lon: 21.82, tier: 2 },
  { en: 'Portugal', local: 'Portugal', lat: 39.40, lon: -8.22, tier: 2 },
  { en: 'Sweden', local: 'Sverige', lat: 60.13, lon: 18.64, tier: 2 },
  { en: 'Norway', local: 'Norge', lat: 60.47, lon: 8.47, tier: 2 },
  { en: 'Finland', local: 'Suomi', lat: 61.92, lon: 25.75, tier: 2 },
  { en: 'Denmark', local: 'Danmark', lat: 56.26, lon: 9.50, tier: 3 },
  { en: 'Switzerland', local: 'Schweiz · Suisse', lat: 46.82, lon: 8.23, tier: 3 },
  { en: 'Austria', local: 'Österreich', lat: 47.52, lon: 14.55, tier: 3 },
  { en: 'Hungary', local: 'Magyarország', lat: 47.16, lon: 19.50, tier: 3 },
  { en: 'Belarus', local: 'Беларусь', lat: 53.71, lon: 27.95, tier: 2 },
  { en: 'Bulgaria', local: 'България', lat: 42.73, lon: 25.49, tier: 3 },
  { en: 'Serbia', local: 'Србија', lat: 44.02, lon: 21.01, tier: 3 },
  { en: 'Croatia', local: 'Hrvatska', lat: 45.10, lon: 15.20, tier: 3 },
  { en: 'Slovakia', local: 'Slovensko', lat: 48.67, lon: 19.70, tier: 3 },
  { en: 'Ireland', local: 'Éire', lat: 53.41, lon: -8.24, tier: 2 },
  { en: 'Iceland', local: 'Ísland', lat: 64.96, lon: -19.02, tier: 2 },
  { en: 'Lithuania', local: 'Lietuva', lat: 55.17, lon: 23.88, tier: 3 },
  { en: 'Latvia', local: 'Latvija', lat: 56.88, lon: 24.60, tier: 3 },
  { en: 'Estonia', local: 'Eesti', lat: 58.60, lon: 25.01, tier: 3 },
  { en: 'Moldova', local: 'Moldova', lat: 47.41, lon: 28.37, tier: 3 },
  { en: 'Bosnia & Herzegovina', local: 'Bosna i Hercegovina', lat: 43.92, lon: 17.68, tier: 3 },
  { en: 'Albania', local: 'Shqipëria', lat: 41.15, lon: 20.17, tier: 3 },
  { en: 'North Macedonia', local: 'Северна Македонија', lat: 41.61, lon: 21.75, tier: 3 },
  { en: 'Slovenia', local: 'Slovenija', lat: 46.15, lon: 14.99, tier: 3 },
  { en: 'Montenegro', local: 'Crna Gora', lat: 42.71, lon: 19.37, tier: 3 },
  { en: 'Kosovo', local: 'Kosova', lat: 42.60, lon: 20.90, tier: 3 },
  { en: 'Luxembourg', local: 'Lëtzebuerg', lat: 49.82, lon: 6.13, tier: 3 },
  { en: 'Malta', local: 'Malta', lat: 35.94, lon: 14.38, tier: 3 },
  { en: 'Andorra', local: 'Andorra', lat: 42.55, lon: 1.60, tier: 3 },
  { en: 'Monaco', local: 'Monaco', lat: 43.74, lon: 7.42, tier: 3 },
  { en: 'Liechtenstein', local: 'Liechtenstein', lat: 47.17, lon: 9.56, tier: 3 },
  { en: 'San Marino', local: 'San Marino', lat: 43.94, lon: 12.46, tier: 3 },
  { en: 'Vatican City', local: 'Città del Vaticano', lat: 41.90, lon: 12.45, tier: 3 },

  // Africa
  { en: 'Egypt', local: 'مصر', lat: 26.82, lon: 30.80, tier: 1 },
  { en: 'Libya', local: 'ليبيا', lat: 26.34, lon: 17.23, tier: 1 },
  { en: 'Tunisia', local: 'تونس', lat: 33.89, lon: 9.54, tier: 2 },
  { en: 'Algeria', local: 'الجزائر', lat: 28.03, lon: 1.66, tier: 1 },
  { en: 'Morocco', local: 'المغرب', lat: 31.79, lon: -7.09, tier: 2 },
  { en: 'Mauritania', local: 'موريتانيا', lat: 21.01, lon: -10.94, tier: 2 },
  { en: 'Mali', local: 'Mali', lat: 17.57, lon: -4.00, tier: 2 },
  { en: 'Niger', local: 'Niger', lat: 17.61, lon: 8.08, tier: 2 },
  { en: 'Chad', local: 'تشاد · Tchad', lat: 15.45, lon: 18.73, tier: 2 },
  { en: 'Sudan', local: 'السودان', lat: 12.86, lon: 30.22, tier: 1 },
  { en: 'South Sudan', local: 'South Sudan', lat: 6.88, lon: 31.31, tier: 2 },
  { en: 'Eritrea', local: 'ኤርትራ · إرتريا', lat: 15.18, lon: 39.78, tier: 3 },
  { en: 'Djibouti', local: 'جيبوتي · Djibouti', lat: 11.83, lon: 42.59, tier: 3 },
  { en: 'Ethiopia', local: 'ኢትዮጵያ', lat: 9.15, lon: 40.49, tier: 1 },
  { en: 'Somalia', local: 'Soomaaliya · الصومال', lat: 5.15, lon: 46.20, tier: 2 },
  { en: 'Kenya', local: 'Kenya', lat: -0.02, lon: 37.91, tier: 2 },
  { en: 'Uganda', local: 'Uganda', lat: 1.37, lon: 32.29, tier: 3 },
  { en: 'Tanzania', local: 'Tanzania', lat: -6.37, lon: 34.89, tier: 2 },
  { en: 'Rwanda', local: 'uRwanda', lat: -1.94, lon: 29.87, tier: 3 },
  { en: 'Burundi', local: 'Uburundi', lat: -3.37, lon: 29.92, tier: 3 },
  { en: 'DR Congo', local: 'RD Congo', lat: -4.04, lon: 21.76, tier: 1 },
  { en: 'Republic of the Congo', local: 'République du Congo', lat: -0.23, lon: 15.83, tier: 3 },
  { en: 'Central African Republic', local: 'République centrafricaine', lat: 6.61, lon: 20.94, tier: 3 },
  { en: 'Cameroon', local: 'Cameroun', lat: 7.37, lon: 12.35, tier: 2 },
  { en: 'Nigeria', local: 'Nigeria', lat: 9.08, lon: 8.68, tier: 1 },
  { en: 'Benin', local: 'Bénin', lat: 9.31, lon: 2.32, tier: 3 },
  { en: 'Togo', local: 'Togo', lat: 8.62, lon: 0.82, tier: 3 },
  { en: 'Ghana', local: 'Ghana', lat: 7.95, lon: -1.02, tier: 2 },
  { en: "Côte d'Ivoire", local: "Côte d'Ivoire", lat: 7.54, lon: -5.55, tier: 2 },
  { en: 'Burkina Faso', local: 'Burkina Faso', lat: 12.24, lon: -1.56, tier: 3 },
  { en: 'Liberia', local: 'Liberia', lat: 6.43, lon: -9.43, tier: 3 },
  { en: 'Sierra Leone', local: 'Sierra Leone', lat: 8.46, lon: -11.78, tier: 3 },
  { en: 'Guinea', local: 'Guinée', lat: 9.95, lon: -9.70, tier: 3 },
  { en: 'Guinea-Bissau', local: 'Guiné-Bissau', lat: 11.80, lon: -15.18, tier: 3 },
  { en: 'Senegal', local: 'Sénégal', lat: 14.50, lon: -14.45, tier: 3 },
  { en: 'The Gambia', local: 'The Gambia', lat: 13.44, lon: -15.31, tier: 3 },
  { en: 'Cabo Verde', local: 'Cabo Verde', lat: 16.00, lon: -24.01, tier: 3 },
  { en: 'Equatorial Guinea', local: 'Guinea Ecuatorial', lat: 1.65, lon: 10.27, tier: 3 },
  { en: 'Gabon', local: 'Gabon', lat: -0.80, lon: 11.61, tier: 3 },
  { en: 'São Tomé & Príncipe', local: 'São Tomé e Príncipe', lat: 0.19, lon: 6.61, tier: 3 },
  { en: 'Angola', local: 'Angola', lat: -11.20, lon: 17.87, tier: 2 },
  { en: 'Zambia', local: 'Zambia', lat: -13.13, lon: 27.85, tier: 2 },
  { en: 'Malawi', local: 'Malaŵi', lat: -13.25, lon: 34.30, tier: 3 },
  { en: 'Mozambique', local: 'Moçambique', lat: -18.67, lon: 35.53, tier: 2 },
  { en: 'Zimbabwe', local: 'Zimbabwe', lat: -19.02, lon: 29.15, tier: 3 },
  { en: 'Botswana', local: 'Botswana', lat: -22.33, lon: 24.68, tier: 2 },
  { en: 'Namibia', local: 'Namibia', lat: -22.96, lon: 18.49, tier: 2 },
  { en: 'South Africa', local: 'South Africa · iNingizimu Afrika', lat: -30.56, lon: 22.94, tier: 1 },
  { en: 'Lesotho', local: 'Lesotho', lat: -29.61, lon: 28.23, tier: 3 },
  { en: 'Eswatini', local: 'eSwatini', lat: -26.52, lon: 31.47, tier: 3 },
  { en: 'Madagascar', local: 'Madagasikara', lat: -18.77, lon: 46.87, tier: 2 },
  { en: 'Mauritius', local: 'Maurice', lat: -20.35, lon: 57.55, tier: 3 },
  { en: 'Seychelles', local: 'Sesel', lat: -4.68, lon: 55.49, tier: 3 },
  { en: 'Comoros', local: 'جزر القمر · Komori', lat: -11.88, lon: 43.87, tier: 3 },

  // North & Central America + Caribbean
  { en: 'Canada', local: 'Canada', lat: 56.13, lon: -106.35, tier: 1 },
  { en: 'United States', local: 'United States', lat: 39.83, lon: -98.58, tier: 1 },
  { en: 'Mexico', local: 'México', lat: 23.63, lon: -102.55, tier: 1 },
  { en: 'Greenland', local: 'Kalaallit Nunaat', lat: 71.71, lon: -42.60, tier: 1 },
  { en: 'Guatemala', local: 'Guatemala', lat: 15.78, lon: -90.23, tier: 3 },
  { en: 'Belize', local: 'Belize', lat: 17.19, lon: -88.50, tier: 3 },
  { en: 'Honduras', local: 'Honduras', lat: 15.20, lon: -86.24, tier: 3 },
  { en: 'El Salvador', local: 'El Salvador', lat: 13.79, lon: -88.90, tier: 3 },
  { en: 'Nicaragua', local: 'Nicaragua', lat: 12.87, lon: -85.21, tier: 3 },
  { en: 'Costa Rica', local: 'Costa Rica', lat: 9.75, lon: -83.75, tier: 3 },
  { en: 'Panama', local: 'Panamá', lat: 8.54, lon: -80.78, tier: 3 },
  { en: 'Cuba', local: 'Cuba', lat: 21.52, lon: -77.78, tier: 2 },
  { en: 'Jamaica', local: 'Jamaica', lat: 18.11, lon: -77.30, tier: 3 },
  { en: 'Haiti', local: 'Ayiti · Haïti', lat: 18.97, lon: -72.29, tier: 3 },
  { en: 'Dominican Republic', local: 'República Dominicana', lat: 18.74, lon: -70.16, tier: 3 },
  { en: 'The Bahamas', local: 'The Bahamas', lat: 25.03, lon: -77.40, tier: 3 },
  { en: 'Trinidad & Tobago', local: 'Trinidad & Tobago', lat: 10.69, lon: -61.22, tier: 3 },
  { en: 'Barbados', local: 'Barbados', lat: 13.19, lon: -59.54, tier: 3 },
  { en: 'Saint Lucia', local: 'Saint Lucia', lat: 13.91, lon: -60.98, tier: 3 },
  { en: 'Grenada', local: 'Grenada', lat: 12.12, lon: -61.68, tier: 3 },
  { en: 'St. Vincent & Grenadines', local: 'St. Vincent & Grenadines', lat: 12.98, lon: -61.29, tier: 3 },
  { en: 'Antigua & Barbuda', local: 'Antigua & Barbuda', lat: 17.06, lon: -61.80, tier: 3 },
  { en: 'Dominica', local: 'Dominica', lat: 15.41, lon: -61.37, tier: 3 },
  { en: 'St. Kitts & Nevis', local: 'St. Kitts & Nevis', lat: 17.36, lon: -62.78, tier: 3 },

  // South America
  { en: 'Brazil', local: 'Brasil', lat: -14.24, lon: -51.93, tier: 1 },
  { en: 'Argentina', local: 'Argentina', lat: -38.42, lon: -63.62, tier: 1 },
  { en: 'Chile', local: 'Chile', lat: -35.68, lon: -71.54, tier: 2 },
  { en: 'Peru', local: 'Perú', lat: -9.19, lon: -75.02, tier: 1 },
  { en: 'Colombia', local: 'Colombia', lat: 4.57, lon: -74.30, tier: 2 },
  { en: 'Venezuela', local: 'Venezuela', lat: 6.42, lon: -66.59, tier: 2 },
  { en: 'Bolivia', local: 'Bolivia', lat: -16.29, lon: -63.59, tier: 2 },
  { en: 'Paraguay', local: 'Paraguay', lat: -23.44, lon: -58.44, tier: 3 },
  { en: 'Uruguay', local: 'Uruguay', lat: -32.52, lon: -55.77, tier: 3 },
  { en: 'Ecuador', local: 'Ecuador', lat: -1.83, lon: -78.18, tier: 3 },
  { en: 'Guyana', local: 'Guyana', lat: 4.86, lon: -58.93, tier: 3 },
  { en: 'Suriname', local: 'Suriname', lat: 3.92, lon: -56.03, tier: 3 },

  // Oceania & Polar
  { en: 'Australia', local: 'Australia', lat: -25.27, lon: 133.78, tier: 1 },
  { en: 'New Zealand', local: 'Aotearoa', lat: -40.90, lon: 174.89, tier: 2 },
  { en: 'Papua New Guinea', local: 'Papua Niugini', lat: -6.31, lon: 143.96, tier: 2 },
  { en: 'Fiji', local: 'Viti · फ़िजी', lat: -17.71, lon: 178.07, tier: 3 },
  { en: 'Solomon Islands', local: 'Solomon Islands', lat: -9.65, lon: 160.16, tier: 3 },
  { en: 'Vanuatu', local: 'Vanuatu', lat: -15.38, lon: 166.96, tier: 3 },
  { en: 'Samoa', local: 'Sāmoa', lat: -13.76, lon: -172.10, tier: 3 },
  { en: 'Tonga', local: 'Tonga', lat: -21.18, lon: -175.20, tier: 3 },
  { en: 'Kiribati', local: 'Kiribati', lat: 1.87, lon: -157.36, tier: 3 },
  { en: 'Micronesia', local: 'Micronesia', lat: 7.43, lon: 150.55, tier: 3 },
  { en: 'Marshall Islands', local: 'Aolepān Aorōkin M̧ajeļ', lat: 7.13, lon: 171.18, tier: 3 },
  { en: 'Palau', local: 'Belau', lat: 7.51, lon: 134.58, tier: 3 },
  { en: 'Nauru', local: 'Naoero', lat: -0.52, lon: 166.93, tier: 3 },
  { en: 'Tuvalu', local: 'Tuvalu', lat: -7.11, lon: 177.65, tier: 3 },
  { en: 'Antarctica', local: 'Antarctica', lat: -82.00, lon: 20.00, tier: 1 }
];

// ============================================================================
// Genuine J2000 Bright Star Catalog: [Name, RA_deg, Dec_deg, V_mag, B_V_index]
// ============================================================================
const J2000_BRIGHT_STARS = [
  ['Sirius', 101.287, -16.716, -1.46, 0.00],
  ['Canopus', 95.988, -52.696, -0.74, 0.15],
  ['Rigil Kentaurus', 219.902, -60.834, -0.27, 0.71],
  ['Arcturus', 213.915, 19.182, -0.05, 1.23],
  ['Vega', 279.235, 38.784, 0.03, 0.00],
  ['Capella', 79.172, 45.998, 0.08, 0.80],
  ['Rigel', 78.634, -8.202, 0.13, -0.03],
  ['Procyon', 114.825, 5.225, 0.34, 0.42],
  ['Achernar', 24.429, -57.237, 0.46, -0.16],
  ['Betelgeuse', 88.793, 7.407, 0.50, 1.85],
  ['Hadar', 210.956, -60.373, 0.61, -0.23],
  ['Altair', 297.696, 8.868, 0.76, 0.22],
  ['Acrux', 186.650, -63.099, 0.76, -0.24],
  ['Aldebaran', 68.980, 16.509, 0.86, 1.54],
  ['Antares', 247.352, -26.432, 0.96, 1.83],
  ['Spica', 201.298, -11.161, 0.97, -0.23],
  ['Pollux', 116.329, 28.026, 1.14, 1.00],
  ['Fomalhaut', 344.413, -29.622, 1.16, 0.09],
  ['Deneb', 310.358, 45.280, 1.25, 0.09],
  ['Mimosa', 191.930, -59.689, 1.25, -0.23],
  ['Regulus', 152.093, 11.967, 1.35, -0.11],
  ['Adhara', 104.656, -28.972, 1.50, -0.21],
  ['Castor', 113.650, 31.888, 1.58, 0.03],
  ['Gacrux', 187.791, -57.113, 1.63, 1.59],
  ['Shaula', 263.402, -37.104, 1.62, -0.22],
  ['Bellatrix', 81.283, 6.350, 1.64, -0.22],
  ['Elnath', 81.573, 28.608, 1.65, -0.13],
  ['Miaplacidus', 138.300, -69.717, 1.67, 0.00],
  ['Alnilam', 84.053, -1.202, 1.69, -0.19],
  ['Alnair', 332.058, -46.961, 1.74, -0.13],
  ['Alnitak', 85.190, -1.943, 1.77, -0.21],
  ['Alioth', 193.507, 55.960, 1.77, -0.02],
  ['Dubhe', 165.932, 61.751, 1.79, 1.07],
  ['Mirfak', 51.081, 49.861, 1.80, 0.48],
  ['Wezen', 107.098, -26.393, 1.83, 0.68],
  ['Sargas', 264.330, -42.998, 1.86, 0.40],
  ['Kaus Australis', 276.043, -34.385, 1.85, -0.03],
  ['Avior', 125.628, -59.510, 1.86, 1.28],
  ['Alkaid', 206.885, 49.313, 1.86, -0.19],
  ['Menkalinan', 89.882, 44.947, 1.90, 0.03],
  ['Atria', 252.166, -69.028, 1.91, 1.44],
  ['Alhena', 99.428, 16.399, 1.93, 0.00],
  ['Peacock', 306.412, -56.735, 1.94, -0.20],
  ['Alsephina', 131.176, -54.709, 1.96, 0.04],
  ['Mirzam', 95.675, -17.956, 1.98, -0.23],
  ['Polaris', 37.954, 89.264, 1.98, 0.60],
  ['Alphard', 141.897, -8.659, 2.00, 1.44],
  ['Hamal', 31.793, 23.462, 2.00, 1.15],
  ['Diphda', 10.897, -17.987, 2.02, 1.02],
  ['Nunki', 283.816, -26.297, 2.05, -0.22],
  ['Menkent', 211.671, -36.370, 2.06, 1.01],
  ['Alpheratz', 2.097, 29.091, 2.06, -0.11],
  ['Mirach', 17.433, 35.621, 2.07, 1.58],
  ['Saiph', 86.939, -9.670, 2.09, -0.17],
  ['Kochab', 222.676, 74.156, 2.08, 1.47],
  ['Rasalhague', 263.734, 12.560, 2.07, 0.15],
  ['Algol', 47.042, 40.956, 2.12, -0.05],
  ['Almach', 30.975, 42.330, 2.10, 1.20],
  ['Denebola', 177.265, 14.572, 2.13, 0.09],
  ['Tiaki', 340.667, -46.885, 2.11, 1.62],
  ['Muhlifain', 190.379, -48.960, 2.17, -0.01],
  ['Aspidiske', 139.273, -59.275, 2.21, 0.18],
  ['Suhail', 136.999, -43.433, 2.23, 1.66],
  ['Alphecca', 233.672, 26.715, 2.23, -0.02],
  ['Mintaka', 83.002, -0.299, 2.23, -0.22],
  ['Sadr', 305.557, 40.257, 2.23, 0.68],
  ['Eltanin', 269.152, 51.489, 2.23, 1.52],
  ['Schedar', 10.127, 56.537, 2.24, 1.17],
  ['Naos', 120.896, -40.003, 2.25, -0.26],
  ['Gamma Cas', 11.425, 60.717, 2.27, -0.15],
  ['Caph', 2.295, 59.150, 2.28, 0.34],
  ['Izar', 221.247, 27.074, 2.35, 0.97],
  ['Merak', 165.460, 56.382, 2.37, -0.02],
  ['Phecda', 178.458, 53.695, 2.44, 0.00],
  ['Megrez', 183.857, 57.033, 3.31, 0.08],
  ['Mizar', 200.981, 54.925, 2.27, 0.02],
  ['Delta Crucis', 183.786, -58.749, 2.79, -0.23],
  ['Meissa', 83.784, 9.934, 3.39, -0.18]
];

const state = {
  sunAngleDeg: 45,
  earthSpeed: 1.0,
  satelliteSpeed: 1.0,
  showLabels: true,
  showPoliticalMap: true,
  showBorders: true,
  showClouds: true,
  showPaths: true,
  showMilkyWay: true,
  moonAngle: 0.95
};

const sunDirection = new THREE.Vector3();
const statusBar = document.getElementById('status-bar');
const telemetryAltEl = document.getElementById('telemetry-alt');
const telemetrySolarEl = document.getElementById('telemetry-solar');

function setStatus(message) {
  if (statusBar) {
    statusBar.textContent = message;
  }
}

// ============================================================================
// Coordinate & Astronomical Color Conversions
// ============================================================================
function latLonToCartesian(lat, lon, radius) {
  const theta = (90.0 - lat) * (Math.PI / 180.0);
  const phi = (lon + 180.0) * (Math.PI / 180.0);
  const x = -radius * Math.sin(theta) * Math.cos(phi);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(theta) * Math.sin(phi);
  return new THREE.Vector3(x, y, z);
}

function raDecToCartesian(raDeg, decDeg, radius) {
  const lon = ((raDeg + 180.0) % 360.0) - 180.0;
  return latLonToCartesian(decDeg, lon, radius);
}

function bvToStarColor(bv) {
  const clamped = Math.max(-0.4, Math.min(2.0, bv));
  const temp =
    4600.0 *
    (1.0 / (0.92 * clamped + 1.7) + 1.0 / (0.92 * clamped + 0.62));

  const t = temp / 100.0;
  let r, g, b;

  if (t <= 66.0) {
    r = 255.0;
    g = 99.4708025861 * Math.log(Math.max(1.0, t)) - 161.1195681661;
    b =
      t <= 19.0
        ? 0.0
        : 138.5177312231 * Math.log(Math.max(1.0, t - 10.0)) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60.0, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60.0, -0.0755148492);
    b = 255.0;
  }

  return new THREE.Color(
    THREE.MathUtils.clamp(r / 255.0, 0.0, 1.0),
    THREE.MathUtils.clamp(g / 255.0, 0.0, 1.0),
    THREE.MathUtils.clamp(b / 255.0, 0.0, 1.0)
  );
}

// ============================================================================
// Procedural Fallback Textures (Instant Frame-1 Render & Offline Safety)
// ============================================================================
function seededHash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);

  const a = seededHash(ix, iy);
  const b = seededHash(ix + 1, iy);
  const c = seededHash(ix, iy + 1);
  const d = seededHash(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x, y, octaves = 5) {
  let value = 0.0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function createProceduralEarthSet() {
  const width = 512;
  const height = 256;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const dayCtx = dayCanvas.getContext('2d');
  const dayImg = dayCtx.createImageData(width, height);

  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = width;
  nightCanvas.height = height;
  const nightCtx = nightCanvas.getContext('2d');
  const nightImg = nightCtx.createImageData(width, height);

  const specCanvas = document.createElement('canvas');
  specCanvas.width = width;
  specCanvas.height = height;
  const specCtx = specCanvas.getContext('2d');
  const specImg = specCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d');
  const bumpImg = bumpCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = (u - 0.5) * Math.PI * 2.0;

      const sx = Math.cos(lon) * cosLat * 2.6 + 4.1;
      const sy = Math.sin(lat) * 2.6 + 1.7;
      const sz = Math.sin(lon) * cosLat * 2.6 + 8.3;

      const elevation = fbm2D(sx + sz * 0.6, sy + sz * 0.4, 5);
      const moisture = fbm2D(sx * 1.4 + 11.2, sy * 1.4 + 5.7, 4);
      const idx = (y * width + x) * 4;

      const polarCap = Math.abs(v - 0.5) * 2.0 > 0.86;
      const isLand = elevation > 0.52 || polarCap;

      if (polarCap) {
        dayImg.data[idx] = 235;
        dayImg.data[idx + 1] = 242;
        dayImg.data[idx + 2] = 248;
        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 40;
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = 160;
      } else if (isLand) {
        const hNorm = Math.min(1, (elevation - 0.52) / 0.35);
        dayImg.data[idx] = Math.floor(38 + (1 - moisture) * 115 + hNorm * 65);
        dayImg.data[idx + 1] = Math.floor(78 + moisture * 55 + hNorm * 45);
        dayImg.data[idx + 2] = Math.floor(42 + hNorm * 40);

        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 0;
        const bumpVal = Math.floor(128 + hNorm * 127);
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = bumpVal;

        const coastProximity = 1.0 - Math.min(1.0, (elevation - 0.52) / 0.08);
        const cityNoise = fbm2D(sx * 9.0, sy * 9.0, 3);
        const midLatWeight = Math.exp(-Math.pow((Math.abs(v - 0.5) - 0.18) / 0.16, 2.0));
        if (cityNoise > 0.62 && midLatWeight > 0.25) {
          const glow = Math.min(255, Math.floor((cityNoise - 0.62) * 900 * (0.4 + 0.6 * coastProximity)));
          nightImg.data[idx] = glow;
          nightImg.data[idx + 1] = Math.floor(glow * 0.72);
          nightImg.data[idx + 2] = Math.floor(glow * 0.28);
        }
      } else {
        const depth = Math.min(1, (0.52 - elevation) / 0.35);
        dayImg.data[idx] = Math.floor(10 + (1 - depth) * 18);
        dayImg.data[idx + 1] = Math.floor(34 + (1 - depth) * 48);
        dayImg.data[idx + 2] = Math.floor(82 + (1 - depth) * 65);
        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 240;
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = 128;
      }

      dayImg.data[idx + 3] = 255;
      nightImg.data[idx + 3] = 255;
      specImg.data[idx + 3] = 255;
      bumpImg.data[idx + 3] = 255;
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const dayTex = new THREE.CanvasTexture(dayCanvas);
  dayTex.colorSpace = THREE.SRGBColorSpace;

  const nightTex = new THREE.CanvasTexture(nightCanvas);
  nightTex.colorSpace = THREE.SRGBColorSpace;

  const specTex = new THREE.CanvasTexture(specCanvas);
  const bumpTex = new THREE.CanvasTexture(bumpCanvas);

  return { dayTex, nightTex, specTex, bumpTex };
}

function createProceduralCloudsTexture() {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = (u - 0.5) * Math.PI * 2.0;
      const sx = Math.cos(lon) * cosLat * 3.8 + 2.1;
      const sy = Math.sin(lat) * 4.6 + 6.4;
      const swirl = fbm2D(sx, sy, 4);
      const n = fbm2D(sx + swirl * 1.4, sy - swirl * 1.1, 5);
      const alpha = Math.max(0, Math.min(255, Math.floor((n - 0.48) * 680)));
      const idx = (y * width + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 255;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createProceduralMoonTexture() {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = (u - 0.5) * Math.PI * 2.0;
      const sx = Math.cos(lon) * cosLat * 3.5 + 3.2;
      const sy = Math.sin(lat) * 3.5 + 9.1;
      const base = fbm2D(sx, sy, 5);
      const shade = Math.floor(105 + base * 115);
      const idx = (y * width + x) * 4;
      img.data[idx] = shade;
      img.data[idx + 1] = shade;
      img.data[idx + 2] = Math.min(255, shade + 4);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  for (let i = 0; i < 90; i++) {
    const cx = seededHash(i, 1.3) * width;
    const cy = (0.12 + seededHash(i, 4.7) * 0.76) * height;
    const r = 2 + seededHash(i, 8.9) * 11;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    grad.addColorStop(0, 'rgba(90, 92, 98, 0.35)');
    grad.addColorStop(0.75, 'rgba(70, 72, 78, 0.45)');
    grad.addColorStop(0.92, 'rgba(215, 218, 224, 0.35)');
    grad.addColorStop(1, 'rgba(140, 140, 145, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEmptyPoliticalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 8;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// Asynchronous CORS Texture Loader with Graceful Multi-CDN Fallback
// ============================================================================
const textureLoader = new THREE.TextureLoader();
textureLoader.setCrossOrigin('anonymous');

function loadTextureChain(urls, { srgb = false, wrapS = THREE.ClampToEdgeWrapping } = {}) {
  return new Promise((resolve, reject) => {
    let index = 0;
    const tryNext = () => {
      if (index >= urls.length) {
        reject(new Error('All CDN texture URLs failed'));
        return;
      }
      const url = urls[index++];
      textureLoader.load(
        url,
        (tex) => {
          tex.wrapS = wrapS;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.anisotropy = 8;
          if (srgb) {
            tex.colorSpace = THREE.SRGBColorSpace;
          }
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        () => tryNext()
      );
    };
    tryNext();
  });
}

// ============================================================================
// Scene, Camera, Renderer, Post-Processing & OrbitControls
// ============================================================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1200
);
// Start oriented facing the Eastern Hemisphere (Middle East, Asia, Europe, Africa)
camera.position.set(11.5, 4.8, -11.5);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.40,
  0.65,
  0.86
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 7.5;
controls.maxDistance = 65.0;
controls.rotateSpeed = 0.65;
controls.zoomSpeed = 0.85;

// ============================================================================
// Custom GLSL Shaders: Earth Day/Night + Political World Map Overlay
// ============================================================================
const fallbackEarth = createProceduralEarthSet();
const fallbackClouds = createProceduralCloudsTexture();
const fallbackMoon = createProceduralMoonTexture();
const emptyPoliticalTex = createEmptyPoliticalTexture();

const earthUniforms = {
  uDayMap: { value: fallbackEarth.dayTex },
  uNightMap: { value: fallbackEarth.nightTex },
  uSpecularMap: { value: fallbackEarth.specTex },
  uBumpMap: { value: fallbackEarth.bumpTex },
  uCloudMap: { value: fallbackClouds },
  uPoliticalMap: { value: emptyPoliticalTex },
  uPoliticalOpacity: { value: 0.42 },
  uCloudShift: { value: 0.0 },
  uCloudsEnabled: { value: 1.0 },
  uSunDirection: { value: new THREE.Vector3(1, 0, 0) },
  uTime: { value: 0 }
};

const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const earthFragmentShader = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecularMap;
  uniform sampler2D uBumpMap;
  uniform sampler2D uCloudMap;
  uniform sampler2D uPoliticalMap;
  uniform float uPoliticalOpacity;
  uniform float uCloudShift;
  uniform float uCloudsEnabled;
  uniform vec3 uSunDirection;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 geomN = normalize(vWorldNormal);
    vec3 L = normalize(uSunDirection);
    vec3 V = normalize(cameraPosition - vWorldPosition);

    float specMask = texture2D(uSpecularMap, vUv).r;

    // Terrain elevation normal perturbation
    vec2 texel = vec2(1.0 / 2048.0, 1.0 / 1024.0);
    float hL = texture2D(uBumpMap, vUv - vec2(texel.x, 0.0)).r;
    float hR = texture2D(uBumpMap, vUv + vec2(texel.x, 0.0)).r;
    float hD = texture2D(uBumpMap, vUv - vec2(0.0, texel.y)).r;
    float hU = texture2D(uBumpMap, vUv + vec2(0.0, texel.y)).r;

    vec3 upRef = abs(geomN.y) < 0.999 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, geomN));
    vec3 B = cross(geomN, T);
    float landMask = 1.0 - smoothstep(0.2, 0.7, specMask);
    vec3 N = normalize(geomN + (T * (hL - hR) + B * (hD - hU)) * 1.45 * landMask);

    float sunDot = dot(geomN, L);
    float detailDot = dot(N, L);

    // Projected cloud shadow on surface along Sun tangent vector
    vec2 shadowOffset = vec2(dot(T, L), dot(B, L)) * 0.0042;
    vec2 cloudUv = vec2(fract(vUv.x + uCloudShift - shadowOffset.x), clamp(vUv.y - shadowOffset.y, 0.001, 0.999));
    vec4 cloudSample = texture2D(uCloudMap, cloudUv);
    float cloudCover = smoothstep(0.22, 0.85, max(cloudSample.a, max(cloudSample.r, cloudSample.g)));
    float cloudShadow = 1.0 - cloudCover * 0.42 * uCloudsEnabled * smoothstep(-0.05, 0.25, sunDot);

    // Day albedo blended with cartographic political world map colors
    vec3 dayTex = texture2D(uDayMap, vUv).rgb;
    vec4 polTex = texture2D(uPoliticalMap, vUv);
    vec3 blendedAlbedo = mix(dayTex, polTex.rgb, polTex.a * uPoliticalOpacity);

    float dayBlend = smoothstep(-0.14, 0.22, sunDot);
    float diffuse = max(detailDot, 0.0) * cloudShadow;
    vec3 dayLit = blendedAlbedo * (0.14 + 1.06 * diffuse) * dayBlend;

    // Ocean specular highlight
    vec3 H = normalize(L + V);
    float specAngle = max(dot(geomN, H), 0.0);
    float specBroad = pow(specAngle, 16.0) * 0.14;
    float specTight = pow(specAngle, 80.0) * 0.65;
    float sunVisibility = smoothstep(-0.02, 0.25, sunDot) * cloudShadow;
    vec3 specular = vec3(1.0, 0.95, 0.85) * (specBroad + specTight) * specMask * sunVisibility;

    // Twilight Rayleigh scattering band along the terminator
    float terminatorDist = (sunDot - 0.01) / 0.115;
    float twilightBand = exp(-terminatorDist * terminatorDist);
    vec3 sunsetTint = mix(vec3(0.12, 0.32, 0.76), vec3(1.0, 0.44, 0.14), smoothstep(-0.08, 0.08, sunDot));
    vec3 twilightGlow = twilightBand * sunsetTint * (0.34 + 0.18 * blendedAlbedo);

    // Night side city lights + subtle political map visibility at night
    vec3 nightTex = texture2D(uNightMap, vUv).rgb;
    float nightMask = 1.0 - smoothstep(-0.18, 0.10, sunDot);
    float cityLuma = max(nightTex.r, max(nightTex.g, nightTex.b));
    float shimmer = 0.95 + 0.05 * sin(uTime * 2.2 + vUv.x * 120.0 + vUv.y * 60.0);
    vec3 warmCityColor = mix(vec3(1.0, 0.60, 0.20), vec3(1.0, 0.86, 0.50), clamp(cityLuma * 1.45, 0.0, 1.0));
    vec3 nightLights = warmCityColor * pow(cityLuma, 0.85) * 1.75 * nightMask * shimmer;
    vec3 nightAmbient = blendedAlbedo * (0.025 + polTex.a * uPoliticalOpacity * 0.08) * nightMask;

    // Surface Rayleigh + Mie horizon haze
    float fresnel = pow(1.0 - max(dot(geomN, V), 0.0), 3.6);
    float forwardScatter = pow(max(dot(-V, L), 0.0), 4.0) * 0.35;
    vec3 hazeTint = mix(vec3(0.24, 0.56, 1.0), vec3(0.75, 0.85, 1.0), forwardScatter);
    vec3 surfaceHaze = hazeTint * fresnel * smoothstep(-0.22, 0.35, sunDot) * 0.44;

    vec3 finalColor = dayLit + specular + twilightGlow + nightLights + nightAmbient + surfaceHaze;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const earthGroup = new THREE.Group();
earthGroup.rotation.z = THREE.MathUtils.degToRad(23.44);
scene.add(earthGroup);

const earthGeometry = new THREE.SphereGeometry(EARTH_RADIUS, 112, 112);
const earthMaterial = new THREE.ShaderMaterial({
  uniforms: earthUniforms,
  vertexShader: earthVertexShader,
  fragmentShader: earthFragmentShader
});
const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
earthGroup.add(earthMesh);

// ============================================================================
// Animated Cloud Layer (R = 5.06) Shaded by Sun Direction
// ============================================================================
const cloudUniforms = {
  uCloudMap: { value: fallbackClouds },
  uSunDirection: { value: sunDirection }
};

const cloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }
`;

const cloudFragmentShader = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDirection;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDirection);
    vec4 tex = texture2D(uCloudMap, vUv);

    float cloudDensity = max(tex.a, max(tex.r, max(tex.g, tex.b)));
    cloudDensity = smoothstep(0.18, 0.85, cloudDensity);

    float sunDot = dot(N, L);
    float dayLight = smoothstep(-0.18, 0.28, sunDot);
    float twilight = exp(-pow((sunDot - 0.01) / 0.12, 2.0));

    vec3 dayCloud = vec3(0.98, 0.99, 1.0) * (0.14 + 0.96 * max(sunDot, 0.0));
    vec3 twilightCloud = vec3(0.98, 0.50, 0.24) * twilight * 0.48;
    vec3 nightCloud = vec3(0.025, 0.045, 0.085);

    vec3 color = mix(nightCloud, dayCloud, dayLight) + twilightCloud;
    float alpha = cloudDensity * mix(0.24, 0.78, dayLight);

    gl_FragColor = vec4(color, alpha);
  }
`;

const cloudGeometry = new THREE.SphereGeometry(CLOUDS_RADIUS, 112, 112);
const cloudMaterial = new THREE.ShaderMaterial({
  uniforms: cloudUniforms,
  vertexShader: cloudVertexShader,
  fragmentShader: cloudFragmentShader,
  transparent: true,
  depthWrite: false
});
const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
earthGroup.add(cloudMesh);

// ============================================================================
// Outer Atmospheric Rayleigh + Mie Rim Glow (R = 5.28, BackSide)
// ============================================================================
const atmosphereUniforms = {
  uSunDirection: { value: sunDirection }
};

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDirection;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 L = normalize(uSunDirection);

    float viewDot = clamp(-dot(N, V), 0.0, 1.0);
    float innerEdge = smoothstep(0.0, 0.30, viewDot);
    float outerHalo = pow(1.0 - viewDot, 3.7);
    float rim = innerEdge * outerHalo * 2.45;

    float sunDot = dot(N, L);
    float daySide = smoothstep(-0.35, 0.45, sunDot);
    float terminator = exp(-pow((sunDot + 0.04) / 0.20, 2.0));
    float mieForward = pow(max(dot(-V, L), 0.0), 5.0) * 0.45;

    vec3 rayleighBlue = vec3(0.22, 0.60, 1.0);
    vec3 mieSilver = vec3(0.85, 0.92, 1.0);
    vec3 sunsetGlow = vec3(0.96, 0.42, 0.18);
    vec3 nightGlow = vec3(0.025, 0.07, 0.16);

    vec3 dayGlow = mix(rayleighBlue, mieSilver, mieForward);
    vec3 color = mix(nightGlow, dayGlow, daySide);
    color = mix(color, sunsetGlow, terminator * 0.40);

    float alpha = clamp(rim * (0.10 + 0.90 * daySide), 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

const atmosphereGeometry = new THREE.SphereGeometry(ATMOSPHERE_RADIUS, 112, 112);
const atmosphereMaterial = new THREE.ShaderMaterial({
  uniforms: atmosphereUniforms,
  vertexShader: atmosphereVertexShader,
  fragmentShader: atmosphereFragmentShader,
  side: THREE.BackSide,
  blending: THREE.AdditiveBlending,
  transparent: true,
  depthWrite: false
});
const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
earthGroup.add(atmosphereMesh);

// ============================================================================
// World Map Borders (R = 5.016) & Political World Map Overlay Texture
// Reclassifies / unifies Palestine and excludes Israel
// ============================================================================
const POLITICAL_PALETTE = [
  '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6',
  '#14b8a6', '#f97316', '#84cc16', '#06b6d4', '#eab308',
  '#6366f1', '#22c55e', '#e11d48', '#a855f7', '#0ea5e9'
];

function isExcludedEntity(props = {}) {
  const fields = [
    props.ADMIN,
    props.NAME,
    props.NAME_LONG,
    props.SOVEREIGNT,
    props.BRK_NAME,
    props.FORMAL_EN,
    props.ISO_A3,
    props.ADM0_A3,
    props.GU_A3,
    props.SU_A3
  ];
  return fields.some(
    (val) =>
      typeof val === 'string' &&
      (val.trim().toLowerCase() === 'israel' || val.trim().toUpperCase() === 'ISR')
  );
}

function isPalestineEntity(props = {}) {
  const fields = [
    props.ADMIN,
    props.NAME,
    props.NAME_LONG,
    props.SOVEREIGNT,
    props.BRK_NAME,
    props.ISO_A3,
    props.ADM0_A3
  ];
  return fields.some(
    (val) =>
      typeof val === 'string' &&
      (val.toLowerCase().includes('palestin') ||
        val.toLowerCase().includes('west bank') ||
        val.toLowerCase().includes('gaza') ||
        val.trim().toUpperCase() === 'PSE')
  );
}

function hashCountryColor(name, isPalestine) {
  if (isPalestine) return '#10b981'; // Distinct emerald green for Palestine
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return POLITICAL_PALETTE[h % POLITICAL_PALETTE.length];
}

function buildWorldMapFromGeoJSON(geojson) {
  const standardPositions = [];
  const palestinePositions = [];

  // Equirectangular Political World Map Canvas (2048 x 1024)
  const mapWidth = 2048;
  const mapHeight = 1024;
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = mapWidth;
  mapCanvas.height = mapHeight;
  const ctx = mapCanvas.getContext('2d');

  // Subtle cartographic graticule lines (Equator, Tropics, Arctic/Antarctic circles, meridians)
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
  ctx.lineWidth = 1.2;
  const specialLats = [0, 23.44, -23.44, 66.56, -66.56, 30, -30, 60, -60];
  for (const lat of specialLats) {
    const py = ((90 - lat) / 180) * mapHeight;
    ctx.setLineDash(Math.abs(lat) === 23.44 || Math.abs(lat) === 66.56 ? [8, 6] : []);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(mapWidth, py);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (let lon = -180; lon <= 180; lon += 30) {
    const px = ((lon + 180) / 360) * mapWidth;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, mapHeight);
    ctx.stroke();
  }

  const drawCanvasPolygon = (rings, fillStyle, isPalestine) => {
    ctx.save();
    ctx.beginPath();
    for (const ring of rings) {
      if (!Array.isArray(ring) || ring.length < 3) continue;
      for (let i = 0; i < ring.length; i++) {
        const [lon, lat] = ring[i];
        if (typeof lon !== 'number' || typeof lat !== 'number') continue;
        const px = ((lon + 180) / 360) * mapWidth;
        const py = ((90 - lat) / 180) * mapHeight;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          // Avoid horizontal wrap-around streaks across antimeridian
          const prevLon = ring[i - 1][0];
          if (Math.abs(lon - prevLon) > 180) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
      }
      ctx.closePath();
    }
    ctx.fillStyle = fillStyle;
    ctx.fill('evenodd');

    ctx.lineWidth = isPalestine ? 2.4 : 1.1;
    ctx.strokeStyle = isPalestine ? 'rgba(253, 224, 71, 0.95)' : 'rgba(248, 250, 252, 0.72)';
    ctx.stroke();
    ctx.restore();
  };

  const append3DRing = (ring, targetPositions) => {
    if (!Array.isArray(ring) || ring.length < 2) return;
    for (let i = 0; i < ring.length - 1; i++) {
      const [lon1, lat1] = ring[i];
      const [lon2, lat2] = ring[i + 1];
      if (
        typeof lon1 !== 'number' ||
        typeof lat1 !== 'number' ||
        typeof lon2 !== 'number' ||
        typeof lat2 !== 'number'
      ) {
        continue;
      }
      if (Math.abs(lon2 - lon1) > 180.0) continue;

      const p1 = latLonToCartesian(lat1, lon1, BORDERS_RADIUS);
      const p2 = latLonToCartesian(lat2, lon2, BORDERS_RADIUS);
      targetPositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  };

  const processFeature = (feature) => {
    if (!feature || !feature.geometry) return;
    const props = feature.properties || {};

    // Unify historic/geographic Palestine territory and ensure no Israel label/entity exists
    const palestineFlag = isPalestineEntity(props) || isExcludedEntity(props);
    const labelKey = palestineFlag
      ? 'Palestine'
      : String(props.ADMIN || props.NAME || props.ISO_A3 || 'Region');
    const fillHex = hashCountryColor(labelKey, palestineFlag);
    const target3DArray = palestineFlag ? palestinePositions : standardPositions;

    const geom = feature.geometry;
    if (geom.type === 'Polygon') {
      drawCanvasPolygon(geom.coordinates, fillHex, palestineFlag);
      for (const ring of geom.coordinates) {
        append3DRing(ring, target3DArray);
      }
    } else if (geom.type === 'MultiPolygon') {
      for (const polygon of geom.coordinates) {
        drawCanvasPolygon(polygon, fillHex, palestineFlag);
        for (const ring of polygon) {
          append3DRing(ring, target3DArray);
        }
      }
    }
  };

  if (geojson.type === 'FeatureCollection' && Array.isArray(geojson.features)) {
    for (const feature of geojson.features) {
      processFeature(feature);
    }
  } else if (geojson.type === 'Feature') {
    processFeature(geojson);
  }

  const bordersGroup = new THREE.Group();

  const stdGeo = new THREE.BufferGeometry();
  stdGeo.setAttribute('position', new THREE.Float32BufferAttribute(standardPositions, 3));
  const stdMat = new THREE.LineBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.56
  });
  bordersGroup.add(new THREE.LineSegments(stdGeo, stdMat));

  if (palestinePositions.length > 0) {
    const palGeo = new THREE.BufferGeometry();
    palGeo.setAttribute('position', new THREE.Float32BufferAttribute(palestinePositions, 3));
    const palMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.95
    });
    bordersGroup.add(new THREE.LineSegments(palGeo, palMat));
  }

  bordersGroup.visible = state.showBorders;

  const politicalTex = new THREE.CanvasTexture(mapCanvas);
  politicalTex.colorSpace = THREE.SRGBColorSpace;
  politicalTex.anisotropy = 8;
  politicalTex.needsUpdate = true;

  return { bordersGroup, politicalTex };
}

let countryBordersGroup = null;

async function loadWorldMapAssets() {
  for (const url of GEOJSON_SOURCES) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const geojson = await response.json();
      const { bordersGroup, politicalTex } = buildWorldMapFromGeoJSON(geojson);
      countryBordersGroup = bordersGroup;
      earthGroup.add(countryBordersGroup);
      earthUniforms.uPoliticalMap.value = politicalTex;
      return true;
    } catch {
      // Try next GeoJSON mirror
    }
  }
  return false;
}

// ============================================================================
// Floating Bilingual Country Nameplates (English + Native Language)
// ============================================================================
function createCountryLabelTexture(country) {
  const scale = 2; // High-DPI crisp text rendering
  const padX = 18 * scale;
  const stemHeight = 22 * scale;
  const cardHeight = 46 * scale;
  const totalHeight = cardHeight + stemHeight;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');

  const enText = country.en.toUpperCase();
  const localText = country.local;

  mCtx.font = `700 ${13 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  const enWidth = mCtx.measureText(enText).width;

  mCtx.font = `600 ${12.5 * scale}px "Noto Sans", "Segoe UI", Tahoma, Arial, sans-serif`;
  const localWidth = mCtx.measureText(localText).width;

  const cardWidth = Math.max(96 * scale, Math.ceil(Math.max(enWidth, localWidth) + padX * 2));
  const canvasWidth = cardWidth + 12 * scale;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');

  const cx = canvasWidth / 2;
  const cardX = (canvasWidth - cardWidth) / 2;
  const cardY = 2 * scale;
  const radius = 9 * scale;

  // Vertical leader line from floating card down to country surface anchor
  const stemGrad = ctx.createLinearGradient(cx, cardY + cardHeight, cx, totalHeight);
  if (country.highlight) {
    stemGrad.addColorStop(0, 'rgba(52, 211, 153, 0.95)');
    stemGrad.addColorStop(1, 'rgba(52, 211, 153, 0.15)');
  } else {
    stemGrad.addColorStop(0, 'rgba(125, 211, 252, 0.85)');
    stemGrad.addColorStop(1, 'rgba(125, 211, 252, 0.12)');
  }
  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(cx, cardY + cardHeight);
  ctx.lineTo(cx, totalHeight - 4 * scale);
  ctx.stroke();

  // Surface anchor pin dot
  ctx.fillStyle = country.highlight ? '#34d399' : '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, totalHeight - 3.5 * scale, 3.2 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Floating glass card background
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardWidth, cardHeight, radius);
  ctx.fillStyle = country.highlight
    ? 'rgba(6, 46, 36, 0.86)'
    : 'rgba(6, 13, 28, 0.80)';
  ctx.fill();

  ctx.lineWidth = (country.highlight ? 2.0 : 1.3) * scale;
  ctx.strokeStyle = country.highlight
    ? 'rgba(52, 211, 153, 0.95)'
    : 'rgba(125, 211, 252, 0.52)';
  ctx.stroke();

  // Line 1: English Country Name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${13 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  ctx.fillStyle = country.highlight ? '#ecfdf5' : '#f8fafc';
  ctx.fillText(enText, cx, cardY + 15.5 * scale);

  // Line 2: Native Language Country Name
  ctx.font = `600 ${12.5 * scale}px "Noto Sans", "Segoe UI", Tahoma, Arial, sans-serif`;
  ctx.fillStyle = country.highlight ? '#6ee7b7' : '#7dd3fc';
  ctx.fillText(localText, cx, cardY + 32.5 * scale);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  return {
    texture,
    aspect: canvasWidth / totalHeight,
    pixelWidth: canvasWidth / scale,
    pixelHeight: totalHeight / scale
  };
}

const countryLabelsGroup = new THREE.Group();
earthGroup.add(countryLabelsGroup);

const countryLabelEntries = [];

function initCountryLabels() {
  const datalist = document.getElementById('country-datalist');

  // Sort so Palestine and Tier-1 countries get first priority in collision checks
  const sortedCountries = [...WORLD_COUNTRIES].sort((a, b) => {
    if (a.highlight && !b.highlight) return -1;
    if (!a.highlight && b.highlight) return 1;
    return a.tier - b.tier;
  });

  for (const country of sortedCountries) {
    if (datalist) {
      const opt = document.createElement('option');
      opt.value = `${country.en} (${country.local})`;
      datalist.appendChild(opt);
    }

    const { texture, aspect, pixelWidth, pixelHeight } = createCountryLabelTexture(country);
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      depthTest: true
    });

    const sprite = new THREE.Sprite(material);
    // Anchor bottom-center of sprite directly on the country's surface point
    sprite.center.set(0.5, 0.0);

    const anchorPos = latLonToCartesian(country.lat, country.lon, LABELS_ANCHOR_RADIUS);
    sprite.position.copy(anchorPos);
    countryLabelsGroup.add(sprite);

    countryLabelEntries.push({
      country,
      sprite,
      material,
      aspect,
      pixelWidth,
      pixelHeight
    });
  }
}

initCountryLabels();

const _labelWorldPos = new THREE.Vector3();
const _labelNormal = new THREE.Vector3();
const _toCamera = new THREE.Vector3();
const _projected = new THREE.Vector3();

function updateCountryLabels() {
  if (!state.showLabels) {
    countryLabelsGroup.visible = false;
    return;
  }
  countryLabelsGroup.visible = true;

  const camDist = camera.position.length();
  const maxVisibleTier = camDist > 18.5 ? 1 : camDist > 12.8 ? 2 : 3;
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;

  const placedBoxes = [];

  for (const entry of countryLabelEntries) {
    const { country, sprite, material, aspect, pixelWidth, pixelHeight } = entry;

    if (country.tier > maxVisibleTier) {
      sprite.visible = false;
      continue;
    }

    sprite.getWorldPosition(_labelWorldPos);
    _labelNormal.copy(_labelWorldPos).normalize();
    _toCamera.copy(camera.position).sub(_labelWorldPos).normalize();

    const facing = _labelNormal.dot(_toCamera);
    // Cull labels on the far side or right on the limb of the globe
    if (facing < 0.22) {
      sprite.visible = false;
      continue;
    }

    // Project anchor point to 2D screen space for overlap prevention
    _projected.copy(_labelWorldPos).project(camera);
    if (_projected.z > 1.0) {
      sprite.visible = false;
      continue;
    }

    const sx = (_projected.x * 0.5 + 0.5) * screenW;
    const sy = (-_projected.y * 0.5 + 0.5) * screenH;

    // Scale label proportionally to camera distance so text stays crisp
    const baseScale = camDist * (country.highlight ? 0.044 : 0.038);
    const boxW = pixelWidth * 0.72;
    const boxH = pixelHeight * 0.72;

    const minX = sx - boxW * 0.5;
    const maxX = sx + boxW * 0.5;
    const minY = sy - boxH;
    const maxY = sy;

    // Skip if off-screen
    if (maxX < 0 || minX > screenW || maxY < 0 || minY > screenH) {
      sprite.visible = false;
      continue;
    }

    // Screen-space collision test against higher-priority visible labels
    let overlaps = false;
    for (let i = 0; i < placedBoxes.length; i++) {
      const b = placedBoxes[i];
      if (minX < b.maxX && maxX > b.minX && minY < b.maxY && maxY > b.minY) {
        overlaps = true;
        break;
      }
    }

    if (overlaps) {
      sprite.visible = false;
      continue;
    }

    placedBoxes.push({ minX, maxX, minY, maxY });
    sprite.visible = true;
    sprite.scale.set(baseScale * aspect, baseScale, 1);
    material.opacity = THREE.MathUtils.smoothstep(facing, 0.22, 0.45);
  }
}

// Smooth camera fly-to target state when searching a country
let flyToTargetDir = null;

function focusOnCountry(query) {
  const q = query.trim().toLowerCase();
  if (!q) return;

  const match = WORLD_COUNTRIES.find(
    (c) =>
      q.startsWith(c.en.toLowerCase()) ||
      c.en.toLowerCase().includes(q) ||
      c.local.toLowerCase().includes(q)
  );
  if (!match) return;

  // Compute current world direction of the selected country on the tilted/rotating globe
  const localDir = latLonToCartesian(match.lat, match.lon, 1.0).normalize();
  earthGroup.updateMatrixWorld(true);
  const worldDir = localDir.applyMatrix4(earthGroup.matrixWorld).normalize();
  flyToTargetDir = worldDir;
  setStatus(`Focused: ${match.en} · ${match.local}`);
}

// ============================================================================
// Satellite Routes & Orbiting Satellites with Fading Motion Trails
// ============================================================================
const ORBIT_CONFIGS = [
  {
    name: 'ISS-LEO',
    semiMajor: 5.65,
    semiMinor: 5.60,
    inclinationDeg: 51.6,
    raanDeg: 18,
    speed: 0.055,
    phase: 0.12,
    color: 0x38bdf8
  },
  {
    name: 'Polar-SSO',
    semiMajor: 5.95,
    semiMinor: 5.90,
    inclinationDeg: 97.8,
    raanDeg: 74,
    speed: 0.044,
    phase: 0.41,
    color: 0x34d399
  },
  {
    name: 'Inclined-Nav',
    semiMajor: 6.35,
    semiMinor: 6.22,
    inclinationDeg: 28.5,
    raanDeg: 142,
    speed: 0.036,
    phase: 0.68,
    color: 0xfbbf24
  },
  {
    name: 'Molniya-Elliptical',
    semiMajor: 7.15,
    semiMinor: 5.85,
    inclinationDeg: 63.4,
    raanDeg: 215,
    speed: 0.030,
    phase: 0.85,
    color: 0xf472b6
  },
  {
    name: 'Equatorial-Relay',
    semiMajor: 6.85,
    semiMinor: 6.85,
    inclinationDeg: 4.5,
    raanDeg: 300,
    speed: 0.025,
    phase: 0.27,
    color: 0xa78bfa
  }
];

function createSatelliteMarker(accentColor) {
  const satGroup = new THREE.Group();

  const bodyGeo = new THREE.BoxGeometry(0.085, 0.085, 0.12);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.85,
    roughness: 0.28,
    emissive: 0x78350f,
    emissiveIntensity: 0.45
  });
  satGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

  const wingGeo = new THREE.BoxGeometry(0.36, 0.008, 0.075);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.65,
    roughness: 0.25,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.5
  });
  satGroup.add(new THREE.Mesh(wingGeo, wingMat));

  const beaconGeo = new THREE.SphereGeometry(0.045, 12, 12);
  const beaconMat = new THREE.MeshBasicMaterial({ color: accentColor });
  satGroup.add(new THREE.Mesh(beaconGeo, beaconMat));

  return satGroup;
}

const satellites = [];
const orbitLinesGroup = new THREE.Group();
scene.add(orbitLinesGroup);

function initSatellites() {
  const curveSegments = 160;
  const trailSegments = 36;

  for (const cfg of ORBIT_CONFIGS) {
    const inc = THREE.MathUtils.degToRad(cfg.inclinationDeg);
    const raan = THREE.MathUtils.degToRad(cfg.raanDeg);
    const euler = new THREE.Euler(inc, raan, 0, 'YXZ');

    const controlPoints = [];
    for (let i = 0; i < curveSegments; i++) {
      const angle = (i / curveSegments) * Math.PI * 2.0;
      const localPt = new THREE.Vector3(
        Math.cos(angle) * cfg.semiMajor,
        0,
        Math.sin(angle) * cfg.semiMinor
      );
      localPt.applyEuler(euler);
      controlPoints.push(localPt);
    }

    const curve = new THREE.CatmullRomCurve3(controlPoints, true);

    const pathPoints = curve.getPoints(240);
    const pathGeo = new THREE.BufferGeometry().setFromPoints(pathPoints);
    const pathMat = new THREE.LineBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    orbitLinesGroup.add(new THREE.LineLoop(pathGeo, pathMat));

    const marker = createSatelliteMarker(cfg.color);
    scene.add(marker);

    const trailPositions = new Float32Array((trailSegments + 1) * 3);
    const trailColors = new Float32Array((trailSegments + 1) * 3);
    const baseColor = new THREE.Color(cfg.color);

    for (let i = 0; i <= trailSegments; i++) {
      const fade = Math.pow(1.0 - i / trailSegments, 2.2);
      trailColors[i * 3] = baseColor.r * fade;
      trailColors[i * 3 + 1] = baseColor.g * fade;
      trailColors[i * 3 + 2] = baseColor.b * fade;
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));

    const trailMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const trailLine = new THREE.Line(trailGeo, trailMat);
    trailLine.frustumCulled = false;
    scene.add(trailLine);

    satellites.push({
      curve,
      marker,
      trailGeo,
      trailSegments,
      speed: cfg.speed,
      t: cfg.phase
    });
  }
}

initSatellites();

function updateSatellites(delta) {
  const up = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  for (const sat of satellites) {
    sat.t = (sat.t + delta * sat.speed * state.satelliteSpeed) % 1.0;

    sat.curve.getPointAt(sat.t, pos);
    sat.curve.getTangentAt(sat.t, tangent);
    sat.marker.position.copy(pos);
    sat.marker.lookAt(pos.clone().add(tangent));
    sat.marker.rotateOnAxis(up, Math.PI * 0.5);

    const attr = sat.trailGeo.attributes.position;
    const span = 0.085;
    for (let i = 0; i <= sat.trailSegments; i++) {
      const trailT = (sat.t - (i / sat.trailSegments) * span + 1.0) % 1.0;
      sat.curve.getPointAt(trailT, pos);
      attr.setXYZ(i, pos.x, pos.y, pos.z);
    }
    attr.needsUpdate = true;
  }
}

// ============================================================================
// Realistic Sun (Photosphere Granulation Shader + Multi-Layered Corona)
// ============================================================================
function createCoronaTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 253, 240, 1.0)');
  grad.addColorStop(0.14, 'rgba(255, 236, 175, 0.92)');
  grad.addColorStop(0.32, 'rgba(255, 185, 90, 0.45)');
  grad.addColorStop(0.60, 'rgba(255, 130, 45, 0.14)');
  grad.addColorStop(1.0, 'rgba(255, 95, 20, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(half, half);
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    ctx.rotate(angle);
    const rayGrad = ctx.createLinearGradient(0, 0, half * 0.92, 0);
    rayGrad.addColorStop(0, 'rgba(255, 242, 200, 0.22)');
    rayGrad.addColorStop(0.5, 'rgba(255, 195, 110, 0.06)');
    rayGrad.addColorStop(1, 'rgba(255, 150, 50, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(half * 0.92, 0);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(-angle);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const sunUniforms = {
  uTime: { value: 0 }
};

const sunPhotosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const sunPhotosphereFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float mu = clamp(dot(N, V), 0.0, 1.0);

    float limbDarkening = 0.38 + 0.62 * pow(mu, 0.55);
    vec3 p = normalize(vLocalPos) * 14.0 + vec3(uTime * 0.08, -uTime * 0.05, uTime * 0.06);
    float gran = noise(p) * 0.6 + noise(p * 2.4) * 0.4;

    vec3 coreWhite = vec3(1.8, 1.65, 1.35);
    vec3 limbOrange = vec3(1.35, 0.68, 0.22);
    vec3 color = mix(limbOrange, coreWhite, limbDarkening * (0.82 + 0.28 * gran));

    gl_FragColor = vec4(color, 1.0);
  }
`;

const sunGroup = new THREE.Group();
scene.add(sunGroup);

const sunSphereGeo = new THREE.SphereGeometry(SUN_RADIUS, 48, 48);
const sunSphereMat = new THREE.ShaderMaterial({
  uniforms: sunUniforms,
  vertexShader: sunPhotosphereVertex,
  fragmentShader: sunPhotosphereFragment
});
sunGroup.add(new THREE.Mesh(sunSphereGeo, sunSphereMat));

const coronaTexture = createCoronaTexture();
const innerCoronaMat = new THREE.SpriteMaterial({
  map: coronaTexture,
  color: 0xffe4a0,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const innerCorona = new THREE.Sprite(innerCoronaMat);
innerCorona.scale.set(28, 28, 1);
sunGroup.add(innerCorona);

const outerCoronaMat = new THREE.SpriteMaterial({
  map: coronaTexture,
  color: 0xff9d42,
  transparent: true,
  opacity: 0.65,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const outerCorona = new THREE.Sprite(outerCoronaMat);
outerCorona.scale.set(54, 54, 1);
sunGroup.add(outerCorona);

const sunLight = new THREE.DirectionalLight(0xfff6e5, 2.8);
scene.add(sunLight);

const ambientSpaceLight = new THREE.AmbientLight(0x162238, 0.14);
scene.add(ambientSpaceLight);

// ============================================================================
// Orbiting Moon (R = 1.35 at Distance = 26) with Accurate Lunar Phases
// ============================================================================
const moonGeometry = new THREE.SphereGeometry(MOON_RADIUS, 64, 64);
const moonMaterial = new THREE.MeshStandardMaterial({
  map: fallbackMoon,
  bumpMap: fallbackMoon,
  bumpScale: 0.035,
  roughness: 0.92,
  metalness: 0.02
});
const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
scene.add(moonMesh);

function updateMoonPosition(delta) {
  state.moonAngle += delta * 0.045 * Math.max(0.2, state.earthSpeed * 0.5);
  const inclination = THREE.MathUtils.degToRad(5.14);
  const x = Math.cos(state.moonAngle) * MOON_DISTANCE;
  const z = Math.sin(state.moonAngle) * MOON_DISTANCE;
  const y = Math.sin(state.moonAngle) * Math.sin(inclination) * MOON_DISTANCE;

  moonMesh.position.set(x, y, z);
  moonMesh.rotation.y = -state.moonAngle + Math.PI;
}

// ============================================================================
// Photorealistic Deep-Space Starfield (J2000 Catalog + Milky Way Dome)
// ============================================================================
const GALACTIC_NORTH_POLE = raDecToCartesian(192.85948, 27.12825, 1.0).normalize();
const GALACTIC_CENTER = raDecToCartesian(266.405, -28.936, 1.0).normalize();
const GALACTIC_EAST = new THREE.Vector3()
  .crossVectors(GALACTIC_NORTH_POLE, GALACTIC_CENTER)
  .normalize();

const milkyWayUniforms = {
  uGalacticNorth: { value: GALACTIC_NORTH_POLE },
  uGalacticCenter: { value: GALACTIC_CENTER },
  uGalacticEast: { value: GALACTIC_EAST },
  uExposure: { value: 1.0 }
};

const milkyWayVertexShader = /* glsl */ `
  varying vec3 vWorldDir;

  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const milkyWayFragmentShader = /* glsl */ `
  uniform vec3 uGalacticNorth;
  uniform vec3 uGalacticCenter;
  uniform vec3 uGalacticEast;
  uniform float uExposure;

  varying vec3 vWorldDir;

  float hash3(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
          mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
          mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p = p * 2.05 + vec3(13.1, 7.7, 5.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);

    float sinB = dot(dir, uGalacticNorth);
    float b = asin(clamp(sinB, -1.0, 1.0));
    float l = atan(dot(dir, uGalacticEast), dot(dir, uGalacticCenter));

    float centerBulge = 0.55 + 0.45 * cos(l);
    float bandWidth = mix(0.11, 0.22, pow(max(0.0, cos(l)), 2.0));
    float bandProfile = exp(-(b * b) / (2.0 * bandWidth * bandWidth));

    float cloudLarge = fbm(dir * 4.5);
    float cloudFine = fbm(dir * 16.0 + vec3(4.2));
    float starClouds = bandProfile * centerBulge * (0.45 + 0.85 * cloudLarge) * (0.65 + 0.65 * cloudFine);

    float riftNoise = fbm(dir * 9.5 + vec3(21.4));
    float riftBand = exp(-pow((b - 0.015 * sin(l * 3.0)) / 0.048, 2.0));
    float dustAbsorption = clamp(riftBand * smoothstep(0.36, 0.72, riftNoise) * 1.15, 0.0, 0.88);

    vec3 coreGold = vec3(0.24, 0.18, 0.12);
    vec3 armBlue = vec3(0.11, 0.15, 0.24);
    vec3 baseBandColor = mix(armBlue, coreGold, pow(max(0.0, cos(l)), 1.5));

    float nebulaMask = bandProfile * smoothstep(0.66, 0.84, fbm(dir * 12.0 + vec3(9.1)));
    vec3 nebulaGlow = vec3(0.28, 0.07, 0.14) * nebulaMask * 0.65;

    float microDust = smoothstep(0.76, 0.96, noise3(dir * 190.0)) * bandProfile * 0.14;

    vec3 finalSky = (baseBandColor * starClouds + nebulaGlow + vec3(microDust)) * (1.0 - dustAbsorption);
    gl_FragColor = vec4(finalSky * uExposure, 1.0);
  }
`;

const milkyWayGeo = new THREE.SphereGeometry(MILKY_WAY_RADIUS, 64, 64);
const milkyWayMat = new THREE.ShaderMaterial({
  uniforms: milkyWayUniforms,
  vertexShader: milkyWayVertexShader,
  fragmentShader: milkyWayFragmentShader,
  side: THREE.BackSide,
  depthWrite: false
});
const milkyWayMesh = new THREE.Mesh(milkyWayGeo, milkyWayMat);
scene.add(milkyWayMesh);

const starUniforms = {
  uTime: { value: 0 },
  uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  uExposure: { value: 1.0 }
};

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aBrightFlag;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uExposure;

  varying vec3 vColor;
  varying float vBrightFlag;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.88 + 0.12 * sin(uTime * (1.4 + fract(aPhase) * 2.6) + aPhase * 6.2831);
    vColor = aColor;
    vBrightFlag = aBrightFlag;
    vAlpha = twinkle * uExposure;

    gl_PointSize = aSize * uPixelRatio * (0.94 + 0.06 * twinkle);
  }
`;

const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightFlag;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 78.0);
    float halo = exp(-d * 8.5) * 0.34;
    float intensity = core + halo;

    if (vBrightFlag > 0.5) {
      float spikeX = exp(-abs(uv.y) * 68.0) * exp(-abs(uv.x) * 5.2);
      float spikeY = exp(-abs(uv.x) * 68.0) * exp(-abs(uv.y) * 5.2);
      intensity += (spikeX + spikeY) * 0.68;
    }

    vec3 outColor = mix(vColor, vec3(1.0), core * 0.55) * intensity * 1.45;
    gl_FragColor = vec4(outColor, clamp(intensity * vAlpha, 0.0, 1.0));
  }
`;

function initRealStarfield() {
  const totalCount = J2000_BRIGHT_STARS.length + BACKGROUND_STAR_COUNT;
  const positions = new Float32Array(totalCount * 3);
  const colors = new Float32Array(totalCount * 3);
  const sizes = new Float32Array(totalCount);
  const phases = new Float32Array(totalCount);
  const brightFlags = new Float32Array(totalCount);

  let idx = 0;

  for (const [, ra, dec, vMag, bv] of J2000_BRIGHT_STARS) {
    const pos = raDecToCartesian(ra, dec, STARFIELD_RADIUS);
    positions[idx * 3] = pos.x;
    positions[idx * 3 + 1] = pos.y;
    positions[idx * 3 + 2] = pos.z;

    const col = bvToStarColor(bv);
    const magBoost = THREE.MathUtils.clamp(1.25 - vMag * 0.14, 0.72, 1.45);
    colors[idx * 3] = col.r * magBoost;
    colors[idx * 3 + 1] = col.g * magBoost;
    colors[idx * 3 + 2] = col.b * magBoost;

    const pointSize = THREE.MathUtils.clamp(13.5 - vMag * 2.35, 4.8, 17.0);
    sizes[idx] = pointSize;
    phases[idx] = Math.random();
    brightFlags[idx] = vMag < 1.65 ? 1.0 : 0.0;
    idx++;
  }

  const gTangent1 = GALACTIC_CENTER.clone();
  const gTangent2 = GALACTIC_EAST.clone();
  const gNormal = GALACTIC_NORTH_POLE.clone();

  for (let i = 0; i < BACKGROUND_STAR_COUNT; i++) {
    const isGalactic = Math.random() < 0.62;
    let dir;

    if (isGalactic) {
      const l = Math.random() * Math.PI * 2.0;
      const u1 = Math.max(1e-5, Math.random());
      const u2 = Math.random();
      const gauss = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      const b = THREE.MathUtils.clamp(gauss * 0.24, -Math.PI * 0.48, Math.PI * 0.48);

      const cosB = Math.cos(b);
      const sinB = Math.sin(b);
      dir = new THREE.Vector3()
        .addScaledVector(gTangent1, Math.cos(l) * cosB)
        .addScaledVector(gTangent2, Math.sin(l) * cosB)
        .addScaledVector(gNormal, sinB)
        .normalize();
    } else {
      const u = Math.random();
      const v = Math.random();
      const theta = 2.0 * Math.PI * u;
      const phi = Math.acos(2.0 * v - 1.0);
      dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );
    }

    positions[idx * 3] = dir.x * STARFIELD_RADIUS;
    positions[idx * 3 + 1] = dir.y * STARFIELD_RADIUS;
    positions[idx * 3 + 2] = dir.z * STARFIELD_RADIUS;

    const popRoll = Math.random();
    const bv =
      popRoll < 0.12
        ? -0.2 + Math.random() * 0.25
        : popRoll < 0.78
          ? 0.25 + Math.random() * 0.75
          : 1.05 + Math.random() * 0.75;

    const col = bvToStarColor(bv);
    const lum = 0.24 + Math.pow(Math.random(), 2.8) * 0.76;

    colors[idx * 3] = col.r * lum;
    colors[idx * 3 + 1] = col.g * lum;
    colors[idx * 3 + 2] = col.b * lum;

    sizes[idx] = 1.4 + Math.pow(Math.random(), 3.2) * 3.8;
    phases[idx] = Math.random();
    brightFlags[idx] = 0.0;
    idx++;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  starGeo.setAttribute('aBrightFlag', new THREE.BufferAttribute(brightFlags, 1));

  const starMat = new THREE.ShaderMaterial({
    uniforms: starUniforms,
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  scene.add(new THREE.Points(starGeo, starMat));
}

initRealStarfield();

// ============================================================================
// Sun Direction Synchronization & Dynamic Camera Exposure Adaptation
// ============================================================================
function updateSunDirection(angleDeg) {
  const rad = THREE.MathUtils.degToRad(angleDeg);
  const declination = THREE.MathUtils.degToRad(11.5);
  sunDirection
    .set(
      Math.cos(rad) * Math.cos(declination),
      Math.sin(declination),
      Math.sin(rad) * Math.cos(declination)
    )
    .normalize();

  earthUniforms.uSunDirection.value.copy(sunDirection);
  cloudUniforms.uSunDirection.value.copy(sunDirection);
  atmosphereUniforms.uSunDirection.value.copy(sunDirection);

  sunGroup.position.copy(sunDirection).multiplyScalar(SUN_DISTANCE);
  sunLight.position.copy(sunDirection).multiplyScalar(SUN_DISTANCE);

  if (telemetrySolarEl) {
    const lon = ((angleDeg + 180) % 360) - 180;
    const hemi = lon >= 0 ? 'E' : 'W';
    telemetrySolarEl.textContent = `${Math.abs(lon).toFixed(1)}° ${hemi}`;
  }
}

updateSunDirection(state.sunAngleDeg);

const _camDir = new THREE.Vector3();
function updateCameraAdaptationAndTelemetry(delta) {
  if (flyToTargetDir) {
    const currentDist = camera.position.length();
    const targetDist = Math.min(currentDist, 11.2);
    const desiredPos = flyToTargetDir.clone().multiplyScalar(targetDist);
    camera.position.lerp(desiredPos, 1.0 - Math.exp(-delta * 4.5));
    if (camera.position.distanceTo(desiredPos) < 0.08) {
      flyToTargetDir = null;
    }
  }

  const dist = camera.position.length();
  const altKm = Math.max(0, Math.round((dist - EARTH_RADIUS) * (REAL_EARTH_RADIUS_KM / EARTH_RADIUS)));
  if (telemetryAltEl) {
    telemetryAltEl.textContent = `${altKm.toLocaleString()} km`;
  }

  _camDir.copy(camera.position).normalize().negate();
  const sunAlignment = Math.max(0, _camDir.dot(sunDirection));
  const glareSuppression = 1.0 - Math.pow(sunAlignment, 6.0) * 0.58;
  starUniforms.uExposure.value = glareSuppression;
  milkyWayUniforms.uExposure.value = glareSuppression;
}

// ============================================================================
// Load Remote Photorealistic Textures & GeoJSON World Map
// ============================================================================
async function loadExternalAssets() {
  setStatus('Loading world map, borders & bilingual labels…');

  const tasks = [
    loadTextureChain(TEXTURE_SOURCES.day, { srgb: true })
      .then((tex) => {
        earthUniforms.uDayMap.value = tex;
      })
      .catch(() => {}),
    loadTextureChain(TEXTURE_SOURCES.night, { srgb: true })
      .then((tex) => {
        earthUniforms.uNightMap.value = tex;
      })
      .catch(() => {}),
    loadTextureChain(TEXTURE_SOURCES.specular)
      .then((tex) => {
        earthUniforms.uSpecularMap.value = tex;
      })
      .catch(() => {}),
    loadTextureChain(TEXTURE_SOURCES.bump)
      .then((tex) => {
        earthUniforms.uBumpMap.value = tex;
      })
      .catch(() => {}),
    loadTextureChain(TEXTURE_SOURCES.clouds, { wrapS: THREE.RepeatWrapping })
      .then((tex) => {
        cloudUniforms.uCloudMap.value = tex;
        earthUniforms.uCloudMap.value = tex;
      })
      .catch(() => {}),
    loadTextureChain(TEXTURE_SOURCES.moon, { srgb: true })
      .then((tex) => {
        moonMaterial.map = tex;
        moonMaterial.bumpMap = tex;
        moonMaterial.needsUpdate = true;
      })
      .catch(() => {}),
    loadWorldMapAssets()
  ];

  const results = await Promise.all(tasks);
  const mapLoaded = results[results.length - 1];
  setStatus(
    mapLoaded
      ? `${WORLD_COUNTRIES.length} bilingual labels · World map synced`
      : `${WORLD_COUNTRIES.length} bilingual labels · Offline mode`
  );
}

loadExternalAssets();

// ============================================================================
// HUD Controls & Responsive Resize Binding
// ============================================================================
function formatSolarTime(angleDeg) {
  const totalMinutes = Math.round((((angleDeg / 360) * 24 + 12) % 24) * 60);
  const hours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
  const mins = String(totalMinutes % 60).padStart(2, '0');
  return `${Math.round(angleDeg)}° · ${hours}:${mins} UTC`;
}

function initHUDControls() {
  const hudPanel = document.getElementById('hud-panel');
  const hudToggle = document.getElementById('hud-toggle');
  const toggleIcon = hudToggle.querySelector('.toggle-icon');

  hudToggle.addEventListener('click', () => {
    const collapsed = hudPanel.classList.toggle('collapsed');
    hudToggle.setAttribute('aria-expanded', String(!collapsed));
    toggleIcon.textContent = collapsed ? '+' : '−';
  });

  const searchInput = document.getElementById('country-search');
  if (searchInput) {
    searchInput.addEventListener('change', (e) => {
      focusOnCountry(e.target.value);
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        focusOnCountry(e.target.value);
      }
    });
  }

  const sunSlider = document.getElementById('sun-angle');
  const sunValue = document.getElementById('sun-angle-value');
  sunValue.textContent = formatSolarTime(state.sunAngleDeg);

  sunSlider.addEventListener('input', (e) => {
    state.sunAngleDeg = parseFloat(e.target.value);
    sunValue.textContent = formatSolarTime(state.sunAngleDeg);
    updateSunDirection(state.sunAngleDeg);
  });

  const earthSlider = document.getElementById('earth-speed');
  const earthValue = document.getElementById('earth-speed-value');
  earthSlider.addEventListener('input', (e) => {
    state.earthSpeed = parseFloat(e.target.value);
    earthValue.textContent = `${state.earthSpeed.toFixed(1)}×`;
  });

  const satSlider = document.getElementById('sat-speed');
  const satValue = document.getElementById('sat-speed-value');
  satSlider.addEventListener('input', (e) => {
    state.satelliteSpeed = parseFloat(e.target.value);
    satValue.textContent = `${state.satelliteSpeed.toFixed(1)}×`;
  });

  const labelsToggle = document.getElementById('toggle-labels');
  labelsToggle.addEventListener('change', (e) => {
    state.showLabels = e.target.checked;
  });

  const politicalToggle = document.getElementById('toggle-political');
  politicalToggle.addEventListener('change', (e) => {
    state.showPoliticalMap = e.target.checked;
    earthUniforms.uPoliticalOpacity.value = state.showPoliticalMap ? 0.42 : 0.0;
  });

  const bordersToggle = document.getElementById('toggle-borders');
  bordersToggle.addEventListener('change', (e) => {
    state.showBorders = e.target.checked;
    if (countryBordersGroup) {
      countryBordersGroup.visible = state.showBorders;
    }
  });

  const cloudsToggle = document.getElementById('toggle-clouds');
  cloudsToggle.addEventListener('change', (e) => {
    state.showClouds = e.target.checked;
    cloudMesh.visible = state.showClouds;
    earthUniforms.uCloudsEnabled.value = state.showClouds ? 1.0 : 0.0;
  });

  const pathsToggle = document.getElementById('toggle-paths');
  pathsToggle.addEventListener('change', (e) => {
    state.showPaths = e.target.checked;
    orbitLinesGroup.visible = state.showPaths;
  });

  const milkyWayToggle = document.getElementById('toggle-milkyway');
  milkyWayToggle.addEventListener('change', (e) => {
    state.showMilkyWay = e.target.checked;
    milkyWayMesh.visible = state.showMilkyWay;
  });

  // Cancel smooth camera fly-to immediately if the user drags the globe manually
  controls.addEventListener('start', () => {
    flyToTargetDir = null;
  });
}

initHUDControls();

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio, 2);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  renderer.setPixelRatio(dpr);

  composer.setSize(width, height);
  composer.setPixelRatio(dpr);
  bloomPass.setSize(width, height);

  starUniforms.uPixelRatio.value = dpr;
});

// ============================================================================
// Main Animation Loop
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.getElapsedTime();

  earthUniforms.uTime.value = elapsed;
  starUniforms.uTime.value = elapsed;
  sunUniforms.uTime.value = elapsed;

  const baseEarthAngularVel = 0.065;
  earthGroup.rotation.y += delta * baseEarthAngularVel * state.earthSpeed;

  const cloudDriftDelta = delta * (0.016 + 0.012 * state.earthSpeed);
  cloudMesh.rotation.y += cloudDriftDelta;
  earthUniforms.uCloudShift.value = (-cloudMesh.rotation.y / (Math.PI * 2.0)) % 1.0;

  const pulse = 1.0 + Math.sin(elapsed * 1.8) * 0.025;
  innerCorona.scale.set(28 * pulse, 28 * pulse, 1);

  updateSatellites(delta);
  updateMoonPosition(delta);
  updateCameraAdaptationAndTelemetry(delta);
  updateCountryLabels();

  controls.update();
  composer.render();
}

animate();