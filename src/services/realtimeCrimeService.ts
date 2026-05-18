import crimeData from "../data/crime_data.json";

// 2. Free Bounding-Box Localizer (Zero API Calls)
export const getDistrictByCoords = (lat: number, lon: number) => {
  const found = crimeData.districts.find(d => 
    lat >= d.coordinates.lat.min && lat <= d.coordinates.lat.max &&
    lon >= d.coordinates.lon.min && lon <= d.coordinates.lon.max
  );
  
  return found || crimeData.nationalAverage;
};

// 3. Mathematical Real-Time Calculator
export const calculateRealTimeMetrics = (lat: number, lon: number) => {
  const district = getDistrictByCoords(lat, lon);
  
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  
  // Free simulation logic: Creates fluctuating real-time data that remains 
  // consistent for anyone in the same area at the exact same minute.
  const timeFactor = Math.sin((currentHour * 60 + currentMinute) / 180); 
  const caseFluctuation = Math.floor(timeFactor * district.volatility);
  
  // Ensure recent cases dynamically shift but never go below a realistic minimum
  const recentCases = Math.max(2, Math.abs(currentHour - 4) + caseFluctuation);
  const realTimeScore = Math.max(10, Math.min(100, district.baseScore - (recentCases % 7)));

  return {
    locationName: district.name,
    safetyScore: realTimeScore,
    activeCases: recentCases,
    primaryRisk: district.primaryRisk,
    lastSync: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  };
};
