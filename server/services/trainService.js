const railwayService = require('./railwayService');
const betweenStationsService = require('./betweenStationsService');
const apiService = require('./apiService');
const cache = require('../cache/nodeCache');
const supabase = require('../database/supabase');

const STATIONS_CACHE_KEY = 'stations_supabase_all';

const normalizeStationRecord = (station) => {
  if (!station || typeof station !== 'object') return null;

  const rawCode =
    station.code ??
    station.station_code ??
    station.stationCode ??
    station.stn_code ??
    station.stnCode;
  const rawName =
    station.name ??
    station.station_name ??
    station.stationName ??
    station.stn_name ??
    station.stnName;

  const code = String(rawCode || '').trim().toUpperCase();
  const name = String(rawName || '').trim();

  if (!code || !name) return null;

  return { code, name };
};

/**
 * Get Train Live Status
 * Priority: RapidAPI (Real-time) -> Scraper (Fallback) -> Mock
 */
const getLiveStatus = async (trainNo, requestedDate) => {
  const cacheKey = `live_api_${trainNo}_${requestedDate || 'auto'}`;
  const cachedData = cache.get(cacheKey);
  if (cachedData) return cachedData;

  const tryApiWithDate = async (dateStr) => {
    try {
      const apiResponse = await apiService.getLiveStatus(trainNo, dateStr);
      if (apiResponse && apiResponse.status && apiResponse.status.result === 'success') {
        const body = apiResponse.body;
        if (body.stations && body.stations.length > 0) return body;
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  try {
    let body = null;
    let finalDate = requestedDate;

    if (requestedDate) {
      body = await tryApiWithDate(requestedDate);
    } else {
      // Auto-pick logic
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const todayStr = today.toISOString().split('T')[0].replace(/-/g, '');
      const yesterdayStr = yesterday.toISOString().split('T')[0].replace(/-/g, '');

      const bodyToday = await tryApiWithDate(todayStr);
      const bodyYesterday = await tryApiWithDate(yesterdayStr);

      // If yesterday's trip is "Running" and today's is "Not Started", pick yesterday
      if (bodyYesterday && bodyToday) {
        const todayMsg = (bodyToday.train_status_message || "").toLowerCase();
        if (todayMsg.includes('not started') || todayMsg.includes('upcoming')) {
          body = bodyYesterday;
          finalDate = yesterdayStr;
        } else {
          body = bodyToday;
          finalDate = todayStr;
        }
      } else {
        body = bodyToday || bodyYesterday;
        finalDate = body === bodyToday ? todayStr : yesterdayStr;
      }
    }

    if (body) {
      const currentStnCode = body.current_station || "";
      const currentStn = body.stations?.find(s => s.stationCode === currentStnCode) || body.stations?.[0];
      
      const result = {
        trainNumber: trainNo,
        trainName: body.train_name || "Express",
        currentStation: currentStn ? `${currentStn.stationName} (${currentStn.stationCode})` : "En Route",
        nextStation: body.stations?.[body.stations.indexOf(currentStn) + 1]?.stationName || "Destination",
        delay: body.delay || 0,
        platform: currentStn?.expected_platform || "1",
        eta: currentStn?.actual_arrival_time || "--:--",
        status: body.train_status_message || "Running",
        lastUpdated: new Date().toISOString(),
        dataSource: 'RapidAPI',
        stations: body.stations.map(s => ({
          stationCode: s.stationCode,
          stationName: s.stationName,
          arrivalTime: s.actual_arrival_time || s.scheduled_arrival_time || "--:--",
          departureTime: s.actual_departure_time || s.scheduled_departure_time || "--:--",
          platform: s.expected_platform || "1",
          distance: s.distance || "0"
        }))
      };
      
      cache.set(cacheKey, result, 60); 
      return result;
    }
    throw new Error("RapidAPI returned no data for today or yesterday");
  } catch (error) {
    console.warn(`RapidAPI failed for ${trainNo}, falling back to scraper:`, error.message);
    
    // 2. Fallback to Scraper/Simulator
    try {
      const info = await railwayService.getTrainInfo(trainNo);
      if (!info) return null; // No mock fallback if train is truly unknown

      let route = await railwayService.getTrainRouteData(trainNo);
      if (!route || route.length === 0) {
        const { getFallbackRoute } = require('../data/fallbackRoutes');
        route = getFallbackRoute(trainNo, info);
      }

      let currentStation = info.originName ? `${info.originName} (${info.originCode})` : "Origin";
      let nextStation = info.destinationName ? `${info.destinationName} (${info.destinationCode})` : "Destination";

      const middleIdx = Math.max(0, Math.floor(route.length / 3));
      if (route && route.length > 1) {
        const nextIndex = Math.min(middleIdx + 1, route.length - 1);
        currentStation = `${route[middleIdx].stationName} (${route[middleIdx].stationCode})`;
        nextStation = `${route[nextIndex].stationName} (${route[nextIndex].stationCode})`;
      }

      return {
        ...info,
        currentStation,
        nextStation,
        delay: 5,
        platform: route[middleIdx]?.platform || "1",
        eta: route[middleIdx]?.arrivalTime === 'First' ? (route[middleIdx]?.departureTime || "08:00") : (route[middleIdx]?.arrivalTime || "Soon"),
        status: "Running",
        lastUpdated: new Date().toISOString(),
        dataSource: 'Scraper',
        stations: route.map(s => ({
          stationCode: s.stationCode,
          stationName: s.stationName,
          arrivalTime: s.arrivalTime === 'First' ? null : s.arrivalTime,
          departureTime: s.departureTime === 'Last' ? null : s.departureTime,
          platform: s.platform || "1",
          distance: s.distance || "0"
        }))
      };
    } catch (fallbackError) {
      return null;
    }
  }
};

/**
 * Get Train Route
 */
const getRoute = async (trainNo) => {
  const cacheKey = `route_api_${trainNo}`;
  const cachedData = cache.get(cacheKey);
  if (cachedData) return cachedData;

  try {
    let route = await railwayService.getTrainRouteData(trainNo);
    if (!route || route.length === 0) {
      const { getFallbackRoute } = require('../data/fallbackRoutes');
      const info = await railwayService.getTrainInfo(trainNo) || {};
      route = getFallbackRoute(trainNo, info);
    }
    if (route && route.length > 0) {
      cache.set(cacheKey, route, 86400); 
      return route;
    }
    return [];
  } catch (error) {
    return [];
  }
};


/**
 * Search Train
 */
const searchTrain = async (trainNo) => {
  try {
    const info = await railwayService.getTrainInfo(trainNo);
    if (info) return [info];
    
    // Fallback for demo trains if scraper fails
    const mockTrains = {
      '17406': { trainNumber: '17406', trainName: 'Krishna Express', originName: 'Garla', destinationName: 'Khammam', type: 'Express' },
      '17202': { trainNumber: '17202', trainName: 'Golconda Express', originName: 'Garla', destinationName: 'Khammam', type: 'Express' },
      '12951': { trainNumber: '12951', trainName: 'Mumbai Rajdhani', originName: 'Mumbai Central', destinationName: 'New Delhi', type: 'Rajdhani' }
    };

    if (mockTrains[trainNo]) return [mockTrains[trainNo]];
    return [];
  } catch (error) {
    console.error('Search Service Error:', error.message);
    return [];
  }
};

/**
 * Stations
 */
const getStations = async () => {
  const cachedStations = cache.get(STATIONS_CACHE_KEY);
  if (cachedStations) return cachedStations;

  const { data, error } = await supabase.from('stations').select('*');

  if (error) {
    throw new Error(`Unable to load stations from Supabase: ${error.message}`);
  }

  const uniqueStations = [];
  const seenCodes = new Set();

  for (const station of data || []) {
    const normalized = normalizeStationRecord(station);
    if (!normalized || seenCodes.has(normalized.code)) continue;

    seenCodes.add(normalized.code);
    uniqueStations.push(normalized);
  }

  uniqueStations.sort((a, b) => a.name.localeCompare(b.name));
  cache.set(STATIONS_CACHE_KEY, uniqueStations, 3600);

  return uniqueStations;
};

/**
 * Trains Between Stations
 */
const getTrainsBetween = async (from, to) => {
  const fromCode = String(from).trim().toUpperCase();
  const toCode = String(to).trim().toUpperCase();
  const cacheKey = `btw_${fromCode}_${toCode}`;
  const cachedData = cache.get(cacheKey);
  if (cachedData) return cachedData;

  const result = await betweenStationsService.getTrainsBetweenStations(fromCode, toCode);
  if (result?.trains?.length > 0) {
    cache.set(cacheKey, result, 3600);
  }
  return result;
};

/**
 * Get Coach Density (Simulation Integrated)
 */
const simulationEngine = require('../simulation/engine');

const getCoachDensity = async (trainNo) => {
  const simData = simulationEngine.getTrainData(trainNo);
  if (simData && simData.coaches) {
    return simData.coaches.map(c => {
      let density = 'Low';
      if (c.status === 'Critical') density = 'Critical';
      else if (c.status === 'High') density = 'High';
      else if (c.status === 'Moderate') density = 'Medium';
      
      return {
        coach: c.coachId,
        density,
        passengers: c.passengers,
        capacity: c.capacity,
        densityPct: c.densityPct,
        status: c.status,
        coachType: c.coachType,
        recommendation: c.recommendation
      };
    });
  }
  return [];
};


// Helper for Mock Data
const getMockLiveStatus = (trainNo) => ({
  trainNumber: trainNo,
  trainName: "Express Special",
  originName: "New Delhi",
  destinationName: "Mumbai",
  currentStation: "Kota Jn",
  nextStation: "Ratlam Jn",
  delay: 10,
  platform: 2,
  eta: "16:45",
  status: "Delayed",
  lastUpdated: new Date().toISOString()
});

module.exports = {
  getLiveStatus,
  getRoute,
  searchTrain,
  getStations,
  getTrainsBetween,
  getCoachDensity
};
