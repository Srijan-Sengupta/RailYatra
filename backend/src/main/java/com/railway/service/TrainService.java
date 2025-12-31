package com.railway.service;

import com.railway.dto.TrainAdditionRequest;
import com.railway.dto.TrainRouteRequest;
import com.railway.model.Train;
import com.railway.model.TrainJourney;
import com.railway.model.TrainOfferedClasses;
import com.railway.model.TrainRoute;
import com.railway.repository.*;
import com.railway.utils.CLASS;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TrainService {

    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final StationRepository stationRepository;
    private final TrainOfferedClassesRepository trainOfferedClassesRepo;

    private final int maxPreBookCount = 60;
    private final TrainJourneyRepository trainJourneyRepository;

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

            // Add the train journeys

            if (!trainAdditionRequest.getSchedule_pref()){ // Schedule once true
                TrainJourney trainJourney = createTrainJourney(train, trainAdditionRequest.getSchedule_date());
                trainJourneyRepository.save(trainJourney);
            }else{
                LocalDate date = LocalDate.now();
                for (int next = 1; next <= maxPreBookCount; next++) {
                    date = date.plusDays(1);
                    if(
                            !trainJourneyRepository.existsTrainJourneyByTrain_NumberAndDate(train.getNumber(), date)
                            && (train.getWeekMask() & date.getDayOfWeek().getValue() )!= date.getDayOfWeek().getValue()
                    ){
                        TrainJourney trainJourney = createTrainJourney(train, date);
                        trainJourneyRepository.save(trainJourney);
                    }
                }
            }

            return ResponseEntity.ok("{\"message\": \"Train added successfully\"}");
        }else
            return ResponseEntity.badRequest().body("{\"message\": \"Insufficient Data provided\"}");
    }

    private TrainJourney createTrainJourney(Train train, LocalDate date) {
        TrainJourney trainJourney = new TrainJourney();
        trainJourney.setTrain(train);
        trainJourney.setDate(date);
        trainJourney.setStatus("ACTIVE");
        trainJourney.setIsChartPrepared(false);
        return trainJourney;
    }

    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void addTrainJourney(){
        LocalDate toSchedule = LocalDate.now().plusDays(maxPreBookCount);
        List<Train> trains = trainRepository.findTrainsByDayAndIsScheduled(
                (int) Math.pow(2,toSchedule.getDayOfWeek().getValue()-1)
        );
        for (Train train : trains) {
            if(trainJourneyRepository.existsTrainJourneyByTrain_NumberAndDate(train.getNumber(), toSchedule)){
                TrainJourney journey = createTrainJourney(train, toSchedule);
                trainJourneyRepository.save(journey);
            }
        }
    }
}
