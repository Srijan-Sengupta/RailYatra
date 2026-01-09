package com.railway.repository;

import com.railway.model.Train;
import com.railway.model.TrainJourney;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TrainJourneyRepository extends JpaRepository<TrainJourney, Long> {
    List<TrainJourney> findTrainJourneyByTrain_Number(int trainNumber);

    boolean existsByTrainAndDate(Train train, LocalDate date);

    Optional<TrainJourney> getTrainJourneyByTrainAndDate(Train train, LocalDate date);
}
