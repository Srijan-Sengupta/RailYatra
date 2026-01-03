package com.railway.service;

import com.railway.dto.ClassInfoData;
import com.railway.dto.TrainDTO;
import com.railway.dto.TrainRouteDTO;
import com.railway.model.*;
import com.railway.repository.StationRepository;
import com.railway.repository.TrainJourneyRepository;
import com.railway.repository.TrainRepository;
import com.railway.repository.TrainRouteRepository;
import com.railway.utils.CLASS;
import com.railway.utils.TRAIN_STATUS;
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
    private final TrainRouteRepository trainRouteRepository;

    public ResponseEntity<String> addTrain(TrainDTO trainDTO){
        if(
                !trainRepository.existsTrainByNumber(Integer.parseInt(trainDTO.getTrainId()))
                && !trainDTO.getTrainName().isEmpty()
                && Integer.parseInt(trainDTO.getTrainId())!=0
        ){
            Train  train = trainDTO.getTrain();
            train.setClasses(new ArrayList<>());
            for(ClassInfoData classes: trainDTO.getClasses()){
                TrainOfferedClasses trainOfferedClasses = new TrainOfferedClasses();
                trainOfferedClasses.setTrain(train);
                trainOfferedClasses.setClassCode(CLASS.valueOf(classes.getClassName()));
                trainOfferedClasses.setCoachCount(classes.getCoaches());
                //trainOfferedClassesRepo.save(trainOfferedClasses);
                train.getClasses().add(trainOfferedClasses);
            }
            train.setTrainRoutes(new ArrayList<>());
            for(TrainRouteDTO tr: trainDTO.getStations()){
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

            if (!trainDTO.getTrain().isSchedulePref()){ // Schedule once true
                TrainJourney trainJourney = createTrainJourney(train, trainDTO.getTrain().getSchedule());
                trainJourneyRepository.save(trainJourney);
            }else{
                LocalDate date = LocalDate.now();
                for (int next = 1; next <= maxPreBookCount; next++) {
                    date = date.plusDays(1);
                    if(
                            !trainJourneyRepository.existsByTrainAndDate(train, date)
                            && (train.getWeekMask() & (int)Math.pow(2, 7 - date.getDayOfWeek().getValue()) ) != 0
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
        trainJourney.setStatus(TRAIN_STATUS.ACTIVE);
        trainJourney.setIsChartPrepared(false);
        return trainJourney;
    }

    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void addTrainJourney(){
        LocalDate toSchedule = LocalDate.now().plusDays(maxPreBookCount);
        List<Train> trains = trainRepository.findTrainsByDayAndIsScheduled(
                (int) Math.pow(2,7-toSchedule.getDayOfWeek().getValue())
        );
        for (Train train : trains) {
            if(!trainJourneyRepository.existsByTrainAndDate(train, toSchedule)){
                TrainJourney journey = createTrainJourney(train, toSchedule);
                trainJourneyRepository.save(journey);
            }
        }
    }

    public List<Train> search(String src, String dest, LocalDate date) {
        Station source = stationRepository.findByCode(src).orElseThrow();
        List<Train> trains =  source
                .getTrainRoutes()
                .stream()
                .map(TrainRoute::getAppearingTrain).toList();
        Station destination = stationRepository.findByCode(dest).orElseThrow();
        List<Train> filteredTrains =  destination
                .getTrainRoutes()
                .stream()
                .map(TrainRoute::getAppearingTrain).distinct().filter(
                        appearingTrain ->
                                trains.stream()
                                        .anyMatch(
                                                train -> appearingTrain.getNumber() == train.getNumber()
                                        )
                )
                .filter(
                        train -> trainRouteRepository.getTrainRouteByStationAndAppearingTrain(source, train).orElseThrow().getStationOrder()<trainRouteRepository.getTrainRouteByStationAndAppearingTrain(destination, train).orElseThrow().getStationOrder()
                ).toList();

        return filteredTrains
                .stream().filter(
                        train -> date.equals(train.getSchedule()) ||
                                (train.getWeekMask() & (int)Math.pow(2, 7-date.getDayOfWeek().getValue())) != 0
                ).toList();
    }
}
