package com.railway.service;

import com.railway.dto.ClassInfoData;
import com.railway.dto.TrainDTO;
import com.railway.dto.TrainRouteDTO;
import com.railway.model.*;
import com.railway.repository.*;
import com.railway.utils.CLASS;
import com.railway.utils.SEAT_STATUS;
import com.railway.utils.TRAIN_STATUS;
import lombok.RequiredArgsConstructor;
import org.springframework.data.util.Pair;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TrainService {

    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;

    private final int maxPreBookCount = 60;
    private final TrainJourneyRepository trainJourneyRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final VacantSeatsRepository vacantSeatsRepository;
    private final TrainOfferedClassesRepository trainOfferedClassesRepository;
    private final TicketRepository ticketRepository;
    private final BookingPassengerRepository bookingPassengerRepository;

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
        if (date.isBefore(LocalDate.now()))
            return null;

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
                        train -> {
                            Optional<TrainJourney> journey = trainJourneyRepository.getTrainJourneyByTrainAndDate(train, calculateDate(train, source, date));
                                return journey.isPresent() && journey.get().getStatus().equals(TRAIN_STATUS.ACTIVE);
                        }
                ).toList();
    }

    public double calculateFare(int trainId, String src, String dest, String classCode, String date) throws IllegalArgumentException {
        double srcDist = trainRouteRepository.getTrainRouteByStationAndAppearingTrain(
                stationRepository.findByCode(src).orElseThrow(() ->
                        new IllegalArgumentException("No such Station exists")),
                trainRepository.getTrainByNumber(trainId).orElseThrow()
        ).orElseThrow(() -> new IllegalArgumentException("This train does not appear on that station")).getDistanceFromSrc();
        double destDist = trainRouteRepository.getTrainRouteByStationAndAppearingTrain(
                stationRepository.findByCode(dest).orElseThrow(() ->
                        new IllegalArgumentException("No such Station exists")),
                trainRepository.getTrainByNumber(trainId).orElseThrow()
        ).orElseThrow(() -> new IllegalArgumentException("This train does not appear on that station")).getDistanceFromSrc();
        double distance = destDist - srcDist;
        return CLASS.valueOf(classCode.toUpperCase()).getFare_per_km() * distance;
    }

    public Pair<SEAT_STATUS, Integer> getAvailability(int trainId, String className, String date) throws IllegalArgumentException {
        LocalDate reqDate = LocalDate.parse(date);
        TrainJourney journey = trainJourneyRepository.getTrainJourneyByTrainAndDate(
                trainRepository.getTrainByNumber(trainId).orElseThrow(() ->
                        new IllegalArgumentException("No such train exists")),
                reqDate
        ).orElseThrow(() -> new IllegalArgumentException("No such train exists on that date"));

        long totalSeats = (long) CLASS.valueOf(className).getSeats()
                * trainOfferedClassesRepository.getTrainOfferedClassesByTrainAndClassCode(
                journey.getTrain(), CLASS.valueOf(className)).orElseThrow(
                () -> new IllegalArgumentException("That class does not exist in this train"
                )).getCoachCount();

        long canceledSeats = vacantSeatsRepository
                .countByTrainJourneyAndClassCode(journey, CLASS.valueOf(className.toUpperCase()));

        long bookedSeats = ticketRepository.countConfirmedSeats(journey, CLASS.valueOf(className));
        long waitingListedSeats = bookingPassengerRepository.getWaitingQueue(journey, CLASS.valueOf(className)).size();
        long availableSeats = totalSeats + canceledSeats - bookedSeats - waitingListedSeats;

        return Pair.of(availableSeats < 0 ? SEAT_STATUS.WAITING : SEAT_STATUS.AVAILABLE, (int) Math.abs(availableSeats));
    }

    public LocalDate calculateDate(Train train, Station src, LocalDate date) throws IllegalArgumentException {
        int offset = trainRouteRepository
                .getTrainRouteByStationAndAppearingTrain(src, train)
                .orElseThrow(() -> new IllegalArgumentException("Train does not appear on this station"))
                .getDay() - 1;
        return date.minusDays(offset);
    }

    public void cancelTrain(Train train, LocalDate date, String reason){
        TrainJourney trainJourney = trainJourneyRepository.getTrainJourneyByTrainAndDate(train, date).orElseThrow(() -> new IllegalArgumentException("Train does not appear on this date"));
        trainJourney.setStatus(TRAIN_STATUS.CANCELLED);
        TrainCancellation trainCancellation = new TrainCancellation();
        trainCancellation.setTrainJourney(trainJourney);
        trainCancellation.setReason(reason);
        trainJourneyRepository.save(trainJourney);

        List<BookingPassenger> cancellingPassengers = bookingPassengerRepository.findBookingPassengersByTicket_TrainJourney(trainJourney);
        cancellingPassengers.forEach(bookingPassenger -> {
            bookingPassenger.setBookingStatus(com.railway.utils.BOOKING_STATUS.CANCELLED);
            bookingPassenger.getTicket().setFareAmount(0.0);
            bookingPassengerRepository.save(bookingPassenger);
        });

    }
}
