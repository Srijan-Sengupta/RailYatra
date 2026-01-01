package com.railway.service;

import com.railway.model.Station;
import com.railway.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StationService {
    private final StationRepository stationRepository;
    public ResponseEntity<String> addStation(Station station) {
        try{
            stationRepository.save(station);
            return ResponseEntity.ok("{ \"message\": \"Added Station Successfully\"}");
        }catch (Exception e){
            return ResponseEntity.internalServerError().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }

    public ResponseEntity<String> addAllStation(List<Station> stations) {
        try{
            stationRepository.saveAll(stations);
            return ResponseEntity.ok("{ \"message\": \"Added All Stations Successfully\"}");
        }catch (Exception e){
            return ResponseEntity.internalServerError().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }

    public ResponseEntity<String> searchStationByName(String stationName) {
        try{
            List<Station> stations = stationRepository.findStationByNameLike("%"+stationName+"%");
            if(!stations.isEmpty()){
                return ResponseEntity.ok("{ \"stations\":"+stations+"}");
            }else
                return ResponseEntity.badRequest().body("{\"message\": \"Station not found\"}");
        }catch (Exception e){
            return ResponseEntity.badRequest().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }

}
