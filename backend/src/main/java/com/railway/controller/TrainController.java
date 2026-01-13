package com.railway.controller;

import com.railway.dto.ApiResponse;
import com.railway.dto.TrainDTO;
import com.railway.dto.TrainSearchResponse;
import com.railway.model.Train;
import com.railway.repository.TrainRepository;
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
    private final TrainRepository trainRepository;

    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @PostMapping
    public ResponseEntity<String> addTrain(@RequestBody TrainDTO train){
            return trainService.addTrain(train);
    }

    @GetMapping("/search")
    public ResponseEntity<TrainSearchResponse> searchTrain(@RequestParam String source, @RequestParam String destination, @RequestParam @Nullable LocalDate date){
        if(date == null){
            date = LocalDate.now();
        }
        try {
            List<Train> trains = trainService.search(source, destination, date);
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
    @GetMapping("/class-fare")
    public ResponseEntity<ApiResponse> calculateFare(@RequestParam int trainId, @RequestParam String source, @RequestParam String destination, @RequestParam String className, @RequestParam @Nullable String date){
        try{
            if (date == null) {
                date = LocalDate.now().toString();
            }
            double fare = trainService.calculateFare(trainId, source, destination, className, date);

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

    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @DeleteMapping("/cancel")
    public ResponseEntity<ApiResponse> cancelTrain(@RequestParam int trainId, @RequestParam @Nullable LocalDate date, @RequestParam String reason) {
        try {
            if (date == null) {
                date = LocalDate.now();
            }
            trainService.cancelTrain(trainRepository.getTrainByNumber(trainId).orElseThrow(() -> new IllegalArgumentException("No such train exists")), date, reason);
            return ResponseEntity.ok(ApiResponse.builder().message("Train Cancelled").build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }

    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @GetMapping
    public ResponseEntity<ApiResponse> getAllTrains() {
        try {
            return ResponseEntity.ok(ApiResponse.builder().data(trainRepository.findAll().stream().map(
                    TrainDTO::makeTrainDTO
            ).toList()).build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }
}
