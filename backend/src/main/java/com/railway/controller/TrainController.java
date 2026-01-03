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
import com.railway.utils.CLASS;
import jakarta.annotation.Nullable;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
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
            LocalDate reqDate;
            if(date == null)
                reqDate = LocalDate.now();
            else
                reqDate = LocalDate.parse(date);
            if(!trainJourneyRepository.existsByTrainAndDate(trainRepository.getTrainByNumber(trainId).orElseThrow(), reqDate))
                return ResponseEntity.badRequest().body(ApiResponse.builder().message("No such train journey exists").build());

            double srcDist = trainRouteRepository.getTrainRouteByStationAndAppearingTrain(
                    stationRepository.findByCode(src).orElseThrow(),
                    trainRepository.getTrainByNumber(trainId).orElseThrow()
            ).orElseThrow().getDistanceFromSrc();
            double destDist = trainRouteRepository.getTrainRouteByStationAndAppearingTrain(
                    stationRepository.findByCode(dest).orElseThrow(),
                    trainRepository.getTrainByNumber(trainId).orElseThrow()
            ).orElseThrow().getDistanceFromSrc();
            double distance = destDist-srcDist;
            double fare = CLASS.valueOf(classCode.toUpperCase()).getFare_per_km() * distance;

            return ResponseEntity.ok(ApiResponse.builder()
                    .data(fare)
                    .build()
            );
        }catch (NoSuchElementException e){
            return ResponseEntity.badRequest().body(
                    ApiResponse.builder().message(e.getMessage() + " code not found").build()
            );
        }catch (IllegalArgumentException e){
            return ResponseEntity.badRequest().body(
                    ApiResponse.builder().message("Class not found").build()
            );
        }catch (DateTimeParseException e){
            return ResponseEntity.badRequest().body(
                    ApiResponse.builder().message(e.getMessage() + " date is not valid").build()
            );
        }
    }
}
