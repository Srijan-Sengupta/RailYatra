package com.railway.controller;

import com.railway.dto.TrainAdditionRequest;
import com.railway.service.TrainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    @PostMapping("/verify_token")
    public String verifyToken(@RequestBody String train){
        return "Success";
    }
}
