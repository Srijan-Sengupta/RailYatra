package com.railway.service;

import com.railway.dto.ClassInfoData;
import com.railway.dto.TrainAdditionRequest;
import com.railway.dto.TrainRouteRequest;
import com.railway.model.Train;
import com.railway.model.TrainJourney;
import com.railway.model.TrainOfferedClasses;
import com.railway.model.TrainRoute;
import com.railway.repository.StationRepository;
import com.railway.repository.TrainJourneyRepository;
import com.railway.repository.TrainRepository;
import com.railway.utils.CLASS;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TrainService {

    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;

    private final int maxPreBookCount = 60;
    private final TrainJourneyRepository trainJourneyRepository;

    public ResponseEntity<String> addTrain(TrainAdditionRequest trainAdditionRequest){
        if(
                !trainRepository.existsTrainByNumber(Integer.parseInt(trainAdditionRequest.getTrainId()))
                && !trainAdditionRequest.getTrainName().isEmpty()
                && Integer.parseInt(trainAdditionRequest.getTrainId())!=0
        ){
            Train  train = trainAdditionRequest.getTrain();
            train.setClasses(new ArrayList<>());
            for(ClassInfoData classes: trainAdditionRequest.getClasses()){
                TrainOfferedClasses trainOfferedClasses = new TrainOfferedClasses();
                trainOfferedClasses.setTrain(train);
                trainOfferedClasses.setClassCode(CLASS.valueOf(classes.getClassName()));
                trainOfferedClasses.setCoachCount(classes.getCoaches());
                //trainOfferedClassesRepo.save(trainOfferedClasses);
                train.getClasses().add(trainOfferedClasses);
            }
            train.setTrainRoutes(new ArrayList<>());
            for(TrainRouteRequest tr: trainAdditionRequest.getStations()){
                TrainRoute trainRoute = tr.getTrainRoute();
                trainRoute.setAppearingTrain(train);
                if(stationRepository.findByCode(tr.getStationCode()).isPresent())
                    trainRoute.setStation(stationRepository.findByCode(tr.getStationCode()).get());
                else
                    return ResponseEntity.badRequest().body(
                            "{\"message\": \"Station code not found.\"}"
                    );
                //trainRouteRepository.save(trainRoute);
                train.getTrainRoutes().add(trainRoute);
            }
            trainRepository.save(train);

            // Add the train journeys

            if (!trainAdditionRequest.getTrain().isSchedulePref()){ // Schedule once true
                TrainJourney trainJourney = createTrainJourney(train, trainAdditionRequest.getScheduleDates());
                trainJourneyRepository.save(trainJourney);
            }else{
                LocalDate date = LocalDate.now();
                for (int next = 1; next <= maxPreBookCount; next++) {
                    date = date.plusDays(1);
                    if(
                            !trainJourneyRepository.existsTrainJourneyByTrain_NumberAndDate(train.getNumber(), date)
                            && (train.getWeekMask() & date.getDayOfWeek().getValue() )== date.getDayOfWeek().getValue()
                    ){
                        TrainJourney trainJourney = createTrainJourney(train, date);
                        trainJourneyRepository.save(trainJourney);
                    }
                }
            }

            return ResponseEntity.ok("{\"message\": \"Train added successfully\"}");
        }else
            return ResponseEntity.badRequest().body("{\"message\": \"Insufficient Data provided or train already exists\"}");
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
