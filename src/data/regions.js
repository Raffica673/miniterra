/**
 * Chile exploration zones: Santiago Metropolitan Region + Puerto Varas (Lake District).
 * Coordinates from Google Maps / OpenStreetMap.
 * Nido de Aguilas: -33.35019, -70.50127 (Lo Barnechea)
 * Puerto Varas: -41.3195, -72.9856 (Los Lagos Region, shore of Lake Llanquihue)
 */

/**
 * Zones (groupings shown as headers in the Scout panel).
 */
export const ZONES = [
  { id: 'santiago', name: 'Santiago Metropolitan' },
  { id: 'los-lagos', name: 'Los Lagos Region' },
];

// Featured special zone
export const NIDO_ZONE = {
  id: 'nido',
  name: 'Nido de Aguilas',
  subtitle: 'Sustainable Design Challenge',
  description: 'Design a renewable micro-grid for Nido de Aguilas and its surrounding hillside. Place solar panels, wind turbines, and battery storage to power the campus sustainably.',
  center: [-33.35019, -70.50127],
  zoom: 16,
  area: '~12 ha',
  terrain: 'Andean foothill, 780–950m elevation',
  climate: 'Semi-arid Mediterranean, high solar potential',
  zone: 'santiago',
  featured: true,
};

// Regular exploration regions
export const REGIONS = [
  {
    id: 'santiago-centro',
    name: 'Santiago Centro',
    description: 'The urban core — dense buildings, heat island effects, limited open space. Great for rooftop solar and battery storage testing.',
    center: [-33.4489, -70.6693],
    zoom: 14,
    area: '~22 km²',
    terrain: 'Flat basin, 520m elevation',
    climate: 'Urban heat island, moderate solar',
    solarPotential: 72,
    windPotential: 18,
    floodRisk: 35,
    zone: 'santiago',
  },
  {
    id: 'maipu-cerrillos',
    name: 'Maipú – Cerrillos',
    description: 'Flat suburban sprawl with large industrial lots. Excellent solar farm potential and space for grid-scale battery storage.',
    center: [-33.5100, -70.7580],
    zoom: 13,
    area: '~80 km²',
    terrain: 'Flat basin, 470–510m',
    climate: 'Open exposure, good solar',
    solarPotential: 82,
    windPotential: 28,
    floodRisk: 20,
    zone: 'santiago',
  },
  {
    id: 'la-florida-penalolen',
    name: 'La Florida – Peñalolén',
    description: 'Piedmont communities at the base of the Andes. Rising elevation gives moderate wind and excellent views for solar tracking.',
    center: [-33.5180, -70.5870],
    zoom: 13,
    area: '~65 km²',
    terrain: 'Piedmont, 550–800m',
    climate: 'Foothill breeze, good solar',
    solarPotential: 78,
    windPotential: 38,
    floodRisk: 25,
    zone: 'santiago',
  },
  {
    id: 'quilicura-lampa',
    name: 'Quilicura – Lampa',
    description: 'Northern industrial corridor with wide-open land. Wind funnels through the Chacabuco pass make it promising for wind energy.',
    center: [-33.3500, -70.7350],
    zoom: 13,
    area: '~100 km²',
    terrain: 'Valley floor, 480–520m',
    climate: 'Channeled wind, strong solar',
    solarPotential: 85,
    windPotential: 55,
    floodRisk: 15,
    zone: 'santiago',
  },
  {
    id: 'lo-barnechea',
    name: 'Lo Barnechea – Farellones',
    description: 'Mountain zone from 700m to 3000m. Extreme elevation = high wind and solar but challenging terrain and flash flood risk in quebradas.',
    center: [-33.3500, -70.4300],
    zoom: 13,
    area: '~120 km²',
    terrain: 'Andes, 700–3200m',
    climate: 'Mountain, high wind + solar',
    solarPotential: 90,
    windPotential: 75,
    floodRisk: 40,
    zone: 'santiago',
  },
  {
    id: 'pudahuel-oeste',
    name: 'Pudahuel Oeste',
    description: 'Western Santiago near the airport. Flat terrain with good solar exposure and proximity to existing grid infrastructure.',
    center: [-33.4400, -70.8300],
    zoom: 13,
    area: '~55 km²',
    terrain: 'Flat, 460–500m',
    climate: 'Coastal influence, moderate',
    solarPotential: 74,
    windPotential: 30,
    floodRisk: 22,
    zone: 'santiago',
  },
  {
    id: 'puerto-varas',
    name: 'Puerto Varas',
    description: 'Lakeside town on Lake Llanquihue in the Los Lagos Region, with the Osorno and Calbuco volcanoes on the horizon. Rainy, windy, and water-rich — ideal for hydro power, with strong wind off the lake and volcano slopes.',
    center: [-41.3195, -72.9856],
    zoom: 12,
    area: '~230 km²',
    terrain: 'Lake District, 50–2650m (Osorno volcano)',
    climate: 'Temperate oceanic, high rainfall, strong wind',
    solarPotential: 35,
    windPotential: 68,
    floodRisk: 55,
    zone: 'los-lagos',
  },
];

export function getRegionById(id) {
  if (id === 'nido') return NIDO_ZONE;
  return REGIONS.find(r => r.id === id) || null;
}

export function getRegionsByZone(zoneId) {
  return REGIONS.filter(r => r.zone === zoneId);
}
