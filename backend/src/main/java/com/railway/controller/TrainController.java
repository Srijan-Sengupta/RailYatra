package com.railway.controller;

import com.railway.dto.ApiResponse;
import com.railway.dto.TrainDTO;
import com.railway.dto.TrainSearchResponse;
import com.railway.model.Train;
import com.railway.repository.StationRepository;
import com.railway.repository.TrainJourneyRepository;
import com.railway.repository.TrainRepository;
import com.railway.repository.TrainRouteRepository;
import com.railway.service.TrainService;
import com.railway.utils.SEAT_STATUS;
import jakarta.annotation.Nullable;
import lombok.RequiredArgsConstructor;
import org.springframework.data.util.Pair;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/trains")
@RequiredArgsConstructor
public class TrainController {
    private final TrainService trainService;
    private final TrainRouteRepository trainRouteRepository;
    private final StationRepository stationRepository;
    private final TrainRepository trainRepository;
    private final TrainJourneyRepository trainJourneyRepository;

    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @PostMapping
    public ResponseEntity<String> addTrain(@RequestBody TrainDTO train){
            return trainService.addTrain(train);
    }

    @GetMapping("/search")
    public ResponseEntity<TrainSearchResponse> searchTrain(@RequestParam String src, @RequestParam String dest, @RequestParam @Nullable LocalDate date){
        if(date == null){
            date = LocalDate.now();
        }
        try {
            List<Train> trains = trainService.search(src, dest, date);
            return ResponseEntity.ok(TrainSearchResponse
                    .builder()
                    .trains(trains.stream().map(TrainDTO::makeTrainDTO).toList())
                    .message("Search Success")
                    .build());
        }catch (NoSuchElementException e){
            return ResponseEntity.badRequest().body(
                    TrainSearchResponse.builder()
                            .message("No such station code exists")
                            .trains(new ArrayList<>())
                    .build()
            );
        }
    }
    @GetMapping("/fare")
    public ResponseEntity<ApiResponse> calculateFare(@RequestParam int trainId, @RequestParam String src, @RequestParam String dest, @RequestParam String classCode,@RequestParam @Nullable String date){
        try{
            if (date == null) {
                date = LocalDate.now().toString();
            }
            double fare = trainService.calculateFare(trainId, src, dest, classCode, date);

            return ResponseEntity.ok(ApiResponse.builder()
                    .data(fare)
                    .build()
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.builder().message(e.getMessage()).build()
            );
        }
    }

    @GetMapping("/class-status")
    public ResponseEntity<ApiResponse> calculateClassStatus(@RequestParam int trainId, @RequestParam String className, @RequestParam @Nullable String date) {
        try {
            if (date == null) {
                date = LocalDate.now().toString();
            }
            Pair<SEAT_STATUS, Integer> availability = trainService.getAvailability(trainId, className, date);
            return ResponseEntity.ok(
                    ApiResponse.builder().data(availability.getFirst().name() + "-" + availability.getSecond()).build()
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.builder().message(e.getMessage()).build()
            );
        }
    }
}
