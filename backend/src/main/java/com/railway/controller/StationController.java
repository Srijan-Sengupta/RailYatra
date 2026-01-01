package com.railway.controller;

import com.railway.model.Station;
import com.railway.service.StationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(("/api/station"))
@RequiredArgsConstructor
public class StationController{

    private final StationService stationService;
    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @PostMapping("/add")
    public ResponseEntity<String> addStation(@RequestBody Station station){
        return stationService.addStation(station);
    }
    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @PostMapping("/addAll")
    public ResponseEntity<String> addAllStation(@RequestBody List<Station> stations){
        return stationService.addAllStation(stations);
    }

    @GetMapping("/search")
    public ResponseEntity<String> searchStation(@RequestParam String name){
        return stationService.searchStationByName(name);
    }
}
