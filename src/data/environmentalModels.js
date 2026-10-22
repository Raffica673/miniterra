/**
 * Environmental data models for Chile's renewable energy exploration zones.
 * Based on published data from:
 * - Explorador Solar (Chilean Ministry of Energy / GIZ)
 * - Global Solar Atlas (World Bank / ESMAP)
 * - Explorador Eólico (Chilean Ministry of Energy)
 * - NASA POWER (Surface Meteorology)
 * - SRTM elevation data
 * - CR2 / DGA hydrological records (Los Lagos precipitation & lake data)
 *
 * Two exploration zones are supported, each with its own tuned model,
 * auto-detected from the raw lat/lng coordinate:
 * - Santiago Metropolitan Region (semi-arid Andean basin)
 *   Lat: -33.65 to -33.20, Lng: -71.05 to -70.30
 * - Puerto Varas / Lake Llanquihue (temperate Lake District, Los Lagos Region)
 *   Lat: -41.55 to -41.05, Lng: -73.25 to -72.45
 */

// Boundaries of the Santiago Metropolitan Region
const SANTIAGO_BOUNDS = { minLat: -33.65, maxLat: -33.20, minLng: -71.05, maxLng: -70.30 };
// Boundaries of the Puerto Varas / Lake Llanquihue zone (incl. Osorno & Calbuco volcanoes)
const PUERTO_VARAS_BOUNDS = { minLat: -41.55, maxLat: -41.05, minLng: -73.25, maxLng: -72.45 };

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

/** Determine which exploration zone a raw coordinate belongs to (defaults to Santiago). */
function detectZone(lat, lng) {
  if (
    lat <= PUERTO_VARAS_BOUNDS.maxLat && lat >= PUERTO_VARAS_BOUNDS.minLat &&
    lng >= PUERTO_VARAS_BOUNDS.minLng && lng <= PUERTO_VARAS_BOUNDS.maxLng
  ) {
    return 'puerto-varas';
  }
  return 'santiago';
}

function clampToZone(rawLat, rawLng, zone) {
  const b = zone === 'puerto-varas' ? PUERTO_VARAS_BOUNDS : SANTIAGO_BOUNDS;
  return [clamp(rawLat, b.minLat, b.maxLat), clamp(rawLng, b.minLng, b.maxLng)];
}

/* ════════════════════════ SANTIAGO METROPOLITAN MODELS ════════════════════════ */

/**
 * Elevation model (meters above sea level)
 * Santiago basin: ~480-560m, Andes foothills: 700-1500m,
 * High Andes (Farellones): 2000-3200m, Coastal range: 600-800m
 */
function getElevationSantiago(lat, lng) {
  let elev = 520;

  if (lng > -70.55) {
    const t = (lng - (-70.55)) / ((-70.30) - (-70.55));
    elev += t * t * 2200;
  }

  if (lng > -70.56 && lng < -70.48 && lat > -33.40 && lat < -33.30) {
    elev = Math.max(elev, 780 + (lng - (-70.56)) / 0.08 * 200);
  }

  if (lng < -70.85) {
    const t = ((-70.85) - lng) / 0.20;
    elev += Math.min(t * 250, 350);
  }

  if (lat > -33.32) elev -= 40;

  const mapochoLat = -33.43;
  const distToMapocho = Math.abs(lat - mapochoLat);
  if (distToMapocho < 0.015 && lng > -70.75 && lng < -70.50) {
    elev -= (1 - distToMapocho / 0.015) * 25;
  }

  if (lat < -33.55) elev -= 20;

  return Math.max(350, Math.min(3200, Math.round(elev)));
}

/**
 * Solar GHI (Global Horizontal Irradiance) in kWh/m²/day
 * Santiago annual average: 4.5-5.5 kWh/m²/day
 */
function getSolarGHISantiago(lat, lng) {
  let ghi = 4.85;
  ghi += ((-33.45) - lat) * 1.0;

  const elev = getElevationSantiago(lat, lng);
  if (elev > 600) ghi += Math.min((elev - 600) / 2000, 0.6);

  const distToCenter = Math.sqrt(Math.pow(lat + 33.4489, 2) + Math.pow(lng + 70.6693, 2));
  if (distToCenter < 0.06) ghi -= (1 - distToCenter / 0.06) * 0.25;

  if (lng < -70.85) ghi -= 0.1;

  return Math.max(3.8, Math.min(6.0, Math.round(ghi * 100) / 100));
}

/**
 * Wind speed at 80m hub height in m/s
 * Santiago basin: 2-4 m/s (sheltered), ridges: 6-10 m/s
 */
function getWindSpeedSantiago(lat, lng) {
  let wind = 3.2;
  const elev = getElevationSantiago(lat, lng);

  if (elev > 700) wind += Math.min((elev - 700) / 400, 5.0);
  if (lat > -33.30 && lng > -70.80 && lng < -70.55) wind += 1.2;
  if (lng > -70.58 && lng < -70.45 && lat > -33.42 && lat < -33.30) wind += 0.8;

  const distToCenter = Math.sqrt(Math.pow(lat + 33.4489, 2) + Math.pow(lng + 70.6693, 2));
  if (distToCenter < 0.08) wind -= (1 - distToCenter / 0.08) * 1.2;

  if (lng < -70.85) wind += 0.8;

  return Math.max(1.5, Math.min(10, Math.round(wind * 10) / 10));
}

/**
 * Temperature (annual average) in °C — Santiago basin: 14-15°C
 */
function getTemperatureSantiago(lat, lng) {
  let temp = 14.5;
  const elev = getElevationSantiago(lat, lng);
  if (elev > 520) temp -= ((elev - 520) / 1000) * 6.0;

  const distToCenter = Math.sqrt(Math.pow(lat + 33.4489, 2) + Math.pow(lng + 70.6693, 2));
  if (distToCenter < 0.06) temp += (1 - distToCenter / 0.06) * 1.5;

  temp += ((-33.45) - lat) * 0.8;

  return Math.max(-5, Math.min(20, Math.round(temp * 10) / 10));
}

/**
 * Flood risk index (0-100) — Santiago
 */
function getFloodRiskSantiago(lat, lng) {
  let risk = 12;
  const elev = getElevationSantiago(lat, lng);
  if (elev < 500) risk += (500 - elev) / 8;

  const mapochoLat = -33.43;
  const distToMapocho = Math.abs(lat - mapochoLat);
  if (distToMapocho < 0.012 && lng > -70.75 && lng < -70.50) {
    risk += (1 - distToMapocho / 0.012) * 45;
  }

  const distToMaipo = Math.abs(lat - (-33.58));
  if (distToMaipo < 0.015) risk += (1 - distToMaipo / 0.015) * 35;

  if (elev > 800 && lng > -70.55) risk += 15;
  if (distToMapocho < 0.05) risk += 8;

  return Math.max(0, Math.min(100, Math.round(risk)));
}

/* ════════════════ PUERTO VARAS / LAKE LLANQUIHUE MODELS ════════════════ */
/*
 * Puerto Varas sits on the shore of Lake Llanquihue at ~50m elevation, with
 * the Osorno (2,652m) and Calbuco (2,003m) volcanoes rising to the east/southeast.
 * The Los Lagos Region has a temperate oceanic climate: high year-round rainfall,
 * cooler, cloudier conditions than Santiago, strong westerly winds off the Pacific,
 * and excellent hydro potential thanks to abundant rivers/lakes.
 */

const LAKE_CENTER = { lat: -41.133, lng: -72.783 }; // Lake Llanquihue true center (41°08'S 72°47'W)
const OSORNO_VOLCANO = { lat: -41.1012, lng: -72.4934 };
const CALBUCO_VOLCANO = { lat: -41.3300, lng: -72.6200 };

/**
 * Elevation model for Puerto Varas / Lake Llanquihue zone.
 * Lake surface: ~50m, town/shoreline: 50-200m,
 * Andean foothills rising sharply toward Osorno/Calbuco: up to 2650m.
 */
function getElevationPuertoVaras(lat, lng) {
  let elev = 90; // Lakeshore town base elevation

  const distToLake = Math.sqrt(Math.pow(lat - LAKE_CENTER.lat, 2) + Math.pow(lng - LAKE_CENTER.lng, 2));
  const LAKE_RADIUS = 0.17;
  if (distToLake < LAKE_RADIUS) return 50;

  elev += Math.max(0, (distToLake - LAKE_RADIUS)) * 900;

  const distToOsorno = Math.sqrt(Math.pow(lat - OSORNO_VOLCANO.lat, 2) + Math.pow(lng - OSORNO_VOLCANO.lng, 2));
  if (distToOsorno < 0.12) {
    elev = Math.max(elev, 2652 * (1 - distToOsorno / 0.12));
  }

  const distToCalbuco = Math.sqrt(Math.pow(lat - CALBUCO_VOLCANO.lat, 2) + Math.pow(lng - CALBUCO_VOLCANO.lng, 2));
  if (distToCalbuco < 0.09) {
    elev = Math.max(elev, 2003 * (1 - distToCalbuco / 0.09));
  }

  if (lng < -73.05) elev = Math.min(elev, 150);

  return Math.max(45, Math.min(2700, Math.round(elev)));
}

/**
 * Solar GHI in kWh/m²/day. The Lake District is much cloudier/rainier than
 * Santiago — annual GHI averages around 3.2-3.8 kWh/m²/day.
 */
function getSolarGHIPuertoVaras(lat, lng) {
  let ghi = 3.3;

  const elev = getElevationPuertoVaras(lat, lng);
  if (elev > 300) ghi += Math.min((elev - 300) / 1500, 0.5);

  if (lng > -72.90) ghi += 0.15;

  return Math.max(2.6, Math.min(4.2, Math.round(ghi * 100) / 100));
}

/**
 * Wind speed at 80m hub height in m/s. Strong westerly Pacific winds,
 * amplified around the open lake surface and on volcano slopes.
 */
function getWindSpeedPuertoVaras(lat, lng) {
  let wind = 4.5;

  const elev = getElevationPuertoVaras(lat, lng);

  const distToLake = Math.sqrt(Math.pow(lat - LAKE_CENTER.lat, 2) + Math.pow(lng - LAKE_CENTER.lng, 2));
  if (distToLake < 0.20) wind += 1.5 * (1 - distToLake / 0.20);

  if (elev > 800) wind += Math.min((elev - 800) / 500, 3.0);
  if (elev > 150 && elev < 800) wind -= 0.5;

  return Math.max(1.5, Math.min(12, Math.round(wind * 10) / 10));
}

/**
 * Temperature (annual average) in °C. Puerto Varas: ~11-12°C annual average.
 */
function getTemperaturePuertoVaras(lat, lng) {
  let temp = 11.2;

  const elev = getElevationPuertoVaras(lat, lng);
  if (elev > 90) temp -= ((elev - 90) / 1000) * 6.0;

  const distToLake = Math.sqrt(Math.pow(lat - LAKE_CENTER.lat, 2) + Math.pow(lng - LAKE_CENTER.lng, 2));
  if (distToLake < 0.15) temp += 0.5 * (1 - distToLake / 0.15);

  return Math.max(-8, Math.min(18, Math.round(temp * 10) / 10));
}

/**
 * Flood risk index (0-100). High year-round precipitation and proximity
 * to Lake Llanquihue create significant flood risk near the shoreline.
 */
function getFloodRiskPuertoVaras(lat, lng) {
  let risk = 25;

  const elev = getElevationPuertoVaras(lat, lng);

  const distToLake = Math.sqrt(Math.pow(lat - LAKE_CENTER.lat, 2) + Math.pow(lng - LAKE_CENTER.lng, 2));
  if (distToLake < 0.19) {
    risk += (1 - Math.max(0, distToLake - 0.17) / 0.02) * 50;
  }

  if (elev < 120) risk += (120 - elev) / 4;
  if (elev > 600) risk -= 10;

  return Math.max(0, Math.min(100, Math.round(risk)));
}

/* ════════════════════════ PUBLIC ZONE-AWARE API ════════════════════════ */

export function getElevation(rawLat, rawLng) {
  const zone = detectZone(rawLat, rawLng);
  const [lat, lng] = clampToZone(rawLat, rawLng, zone);
  return zone === 'puerto-varas' ? getElevationPuertoVaras(lat, lng) : getElevationSantiago(lat, lng);
}

export function getSolarGHI(rawLat, rawLng) {
  const zone = detectZone(rawLat, rawLng);
  const [lat, lng] = clampToZone(rawLat, rawLng, zone);
  return zone === 'puerto-varas' ? getSolarGHIPuertoVaras(lat, lng) : getSolarGHISantiago(lat, lng);
}

/**
 * Solar suitability index (0-100)
 */
export function getSolarIndex(lat, lng) {
  const ghi = getSolarGHI(lat, lng);
  return Math.round(Math.max(0, Math.min(100, ((ghi - 3.5) / 2.5) * 100)));
}

export function getWindSpeed(rawLat, rawLng) {
  const zone = detectZone(rawLat, rawLng);
  const [lat, lng] = clampToZone(rawLat, rawLng, zone);
  return zone === 'puerto-varas' ? getWindSpeedPuertoVaras(lat, lng) : getWindSpeedSantiago(lat, lng);
}

/**
 * Wind suitability index (0-100)
 */
export function getWindIndex(lat, lng) {
  const speed = getWindSpeed(lat, lng);
  if (speed < 3.5) return Math.round((speed / 3.5) * 25);
  if (speed < 5.5) return Math.round(25 + ((speed - 3.5) / 2.0) * 30);
  return Math.round(Math.min(100, 55 + ((speed - 5.5) / 4.5) * 45));
}

export function getTemperature(rawLat, rawLng) {
  const zone = detectZone(rawLat, rawLng);
  const [lat, lng] = clampToZone(rawLat, rawLng, zone);
  return zone === 'puerto-varas' ? getTemperaturePuertoVaras(lat, lng) : getTemperatureSantiago(lat, lng);
}

export function getFloodRisk(rawLat, rawLng) {
  const zone = detectZone(rawLat, rawLng);
  const [lat, lng] = clampToZone(rawLat, rawLng, zone);
  return zone === 'puerto-varas' ? getFloodRiskPuertoVaras(lat, lng) : getFloodRiskSantiago(lat, lng);
}

/**
 * Get all environmental data for a point
 */
export function getEnvironmentalData(lat, lng) {
  return {
    elevation: getElevation(lat, lng),
    solarGHI: getSolarGHI(lat, lng),
    solarIndex: getSolarIndex(lat, lng),
    windSpeed: getWindSpeed(lat, lng),
    windIndex: getWindIndex(lat, lng),
    temperature: getTemperature(lat, lng),
    floodRisk: getFloodRisk(lat, lng),
  };
}
