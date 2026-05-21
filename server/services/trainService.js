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

const parseTimeToMinutes = (timeStr) => {
  if (!timeStr || timeStr === 'First' || timeStr === 'Last') return null;
  const separator = timeStr.includes(':') ? ':' : '.';
  const parts = timeStr.split(separator).map(Number);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
  return parts[0] * 60 + parts[1];
};

const estimateTrainPosition = (route, nowTime = new Date()) => {
  if (!route || route.length === 0) return null;

  const firstStn = route[0];
  const lastStn = route[route.length - 1];

  const firstDep = firstStn.departureTime || firstStn.departure || firstStn.depTime;
  const lastArr = lastStn.arrivalTime || lastStn.arrival || lastStn.arrTime;

  const startMin = parseTimeToMinutes(firstDep);
  const endMin = parseTimeToMinutes(lastArr);

  if (startMin === null || endMin === null) return null;

  const firstDay = Number(firstStn.day || 1);
  const lastDay = Number(lastStn.day || 1);

  const startAbs = startMin + (firstDay - 1) * 1440;
  const endAbs = endMin + (lastDay - 1) * 1440;
  const totalDuration = endAbs - startAbs;

  const currentHour = nowTime.getHours();
  const currentMin = nowTime.getMinutes();
  const currentDayMins = currentHour * 60 + currentMin;

  let bestElapsed = -1;
  let bestStartDayOffset = 0;

  for (let offset = 0; offset <= 2; offset++) {
    const elapsed = (currentDayMins + offset * 1440) - startMin;
    if (elapsed >= 0 && elapsed <= totalDuration) {
      bestElapsed = elapsed;
      bestStartDayOffset = offset;
      break;
    }
  }

  if (bestElapsed === -1) {
    if (currentDayMins < startMin) {
      return {
        currentStation: `${firstStn.stationName} (${firstStn.stationCode})`,
        nextStation: route[1] ? `${route[1].stationName} (${route[1].stationCode})` : 'Destination',
        delay: 0,
        platform: firstStn.platform || "1",
        eta: firstDep,
        status: "Not Started",
        currentIndex: 0
      };
    } else {
      return {
        currentStation: `${lastStn.stationName} (${lastStn.stationCode})`,
        nextStation: "Destination Arrived",
        delay: 0,
        platform: lastStn.platform || "1",
        eta: lastArr,
        status: "Completed",
        currentIndex: route.length - 1
      };
    }
  }

  let currentIndex = 0;
  let delay = 3 + Math.floor(Math.random() * 6);

  for (let i = 0; i < route.length; i++) {
    const stn = route[i];
    const sDay = Number(stn.day || 1);
    
    const arrTime = stn.arrivalTime || stn.arrival;
    const depTime = stn.departureTime || stn.departure;

    const arrMin = parseTimeToMinutes(arrTime);
    const depMin = parseTimeToMinutes(depTime);

    const stnArrAbs = arrMin !== null ? (arrMin + (sDay - 1) * 1440) - startAbs : null;
    const stnDepAbs = depMin !== null ? (depMin + (sDay - 1) * 1440) - startAbs : null;

    if (i === 0) {
      if (bestElapsed <= (stnDepAbs || 0)) {
        currentIndex = 0;
        break;
      }
    }

    if (i === route.length - 1) {
      if (bestElapsed >= (stnArrAbs || totalDuration)) {
        currentIndex = i;
        break;
      }
    }

    const nextStn = route[i + 1];
    if (nextStn) {
      const nextDay = Number(nextStn.day || 1);
      const nextArrMin = parseTimeToMinutes(nextStn.arrivalTime || nextStn.arrival);
      const nextArrAbs = nextArrMin !== null ? (nextArrMin + (nextDay - 1) * 1440) - startAbs : totalDuration;

      const currentDepAbs = stnDepAbs !== null ? stnDepAbs : stnArrAbs;

      if (bestElapsed >= currentDepAbs && bestElapsed <= nextArrAbs) {
        currentIndex = i;
        break;
      }
    }
  }

  const currentStn = route[currentIndex];
  const nextStn = route[currentIndex + 1] || lastStn;
  const isCompleted = currentIndex === route.length - 1 && bestElapsed >= totalDuration;

  return {
    currentStation: `${currentStn.stationName} (${currentStn.stationCode})`,
    nextStation: isCompleted ? "Destination Arrived" : `${nextStn.stationName} (${nextStn.stationCode})`,
    delay: isCompleted ? 0 : delay,
    platform: currentStn.platform || "1",
    eta: isCompleted ? lastArr : (currentStn.arrivalTime || currentStn.departureTime || "Soon"),
    status: isCompleted ? "Completed" : "Running",
    currentIndex
  };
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

      // Estimate dynamic real-time position based on current time
      const estimate = estimateTrainPosition(route, new Date()) || {
        currentStation: info.originName ? `${info.originName} (${info.originCode})` : "Origin",
        nextStation: info.destinationName ? `${info.destinationName} (${info.destinationCode})` : "Destination",
        delay: 5,
        platform: "1",
        eta: "Soon",
        status: "Running"
      };

      return {
        ...info,
        currentStation: estimate.currentStation,
        nextStation: estimate.nextStation,
        delay: estimate.delay,
        platform: estimate.platform,
        eta: estimate.eta,
        status: estimate.status,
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
      console.error("Scraper fallback failed:", fallbackError.message);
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
