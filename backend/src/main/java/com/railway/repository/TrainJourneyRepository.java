package com.railway.repository;

import com.railway.model.TrainJourney;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TrainJourneyRepository extends JpaRepository<TrainJourney, Long> {
    List<TrainJourney> findTrainJourneyByTrain_Number(int trainNumber);
    boolean existsTrainJourneyByTrain_NumberAndDate(int trainNumber, LocalDate date);
}
