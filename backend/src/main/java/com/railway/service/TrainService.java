package com.railway.service;

import com.railway.dto.TrainAdditionRequest;
import com.railway.dto.TrainRouteRequest;
import com.railway.model.Train;
import com.railway.model.TrainOfferedClasses;
import com.railway.model.TrainRoute;
import com.railway.repository.StationRepository;
import com.railway.repository.TrainOfferedClassesRepository;
import com.railway.repository.TrainRepository;
import com.railway.repository.TrainRouteRepository;
import com.railway.utils.CLASS;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TrainService {

    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final StationRepository stationRepository;
    private final TrainOfferedClassesRepository trainOfferedClassesRepo;
    public ResponseEntity<String> addTrain(TrainAdditionRequest trainAdditionRequest){
        if(
                !trainRepository.existsTrainByNumber(trainAdditionRequest.getTrainNumber())
                && !trainAdditionRequest.getTrainName().isEmpty()
                && trainAdditionRequest.getTrainNumber()!=0
        ){
            Train  train = trainAdditionRequest.getTrain();
            train.setClasses(new ArrayList<>());
            for(Map.Entry<String, Integer> classes: trainAdditionRequest.getClasses().entrySet()){
                TrainOfferedClasses trainOfferedClasses = new TrainOfferedClasses();
                trainOfferedClasses.setTrain(train);
                trainOfferedClasses.setClassCode(CLASS.valueOf(classes.getKey()));
                trainOfferedClasses.setCoachCount(classes.getValue());
                //trainOfferedClassesRepo.save(trainOfferedClasses);
                train.getClasses().add(trainOfferedClasses);
            }
            train.setTrainRoutes(new ArrayList<>());
            for(TrainRouteRequest tr: trainAdditionRequest.getTrainRouteRequests()){
                TrainRoute trainRoute = tr.getTrainRoute();
                trainRoute.setAppearingTrain(train);
                if(stationRepository.findByCode(tr.getStation_code()).isPresent())
                    trainRoute.setStation(stationRepository.findByCode(tr.getStation_code()).get());
                else
                    return ResponseEntity.badRequest().body(
                            "{\"message\": \"Station code not found.\"}"
                    );
                //trainRouteRepository.save(trainRoute);
                train.getTrainRoutes().add(trainRoute);
            }
            trainRepository.save(train);
            return ResponseEntity.ok("{\"message\": \"Train added successfully\"}");
        }else
            return ResponseEntity.badRequest().body("{\"message\": \"Insufficient Data provided\"}");
    }

}
