import stationsRawData from "@/data/stations.json"

export interface Station {
  station_code: string
  station_name: string
}

// Transform the raw JSON data [code, name] to the expected format
export function getStations(): Station[] {
  return stationsRawData.map((station) => ({
    station_code: station[0],
    station_name: station[1],
  }))
}

// Get all stations as a cached constant for performance
export const STATIONS: Station[] = getStations()
