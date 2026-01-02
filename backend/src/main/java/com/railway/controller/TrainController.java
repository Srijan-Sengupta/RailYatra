package com.railway.controller;

import com.railway.dto.TrainSearchResponse;
import com.railway.dto.TrainDTO;
import com.railway.model.Train;
import com.railway.service.TrainService;
import jakarta.annotation.Nullable;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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

    //@PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @PostMapping("/add")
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
}
