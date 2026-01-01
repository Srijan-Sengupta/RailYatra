package com.railway.controller;

import com.railway.dto.TrainAdditionRequest;
import com.railway.service.TrainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/trains")
@RequiredArgsConstructor
public class TrainController {
    private final TrainService trainService;

    //@PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).ADMIN, T(com.railway.utils.ROLE).RAILWAY_STAFF)")
    @PostMapping("/add")
    public ResponseEntity<String> addTrain(@RequestBody TrainAdditionRequest train){
            return trainService.addTrain(train);
    }

    @GetMapping("/search")
    public ResponseEntity<String> searchTrain(@RequestParam String src, @RequestParam String dest, @RequestParam LocalDate date){
        return null;
    }
}
