package com.railway.repository;

import com.railway.model.TrainJourney;
import com.railway.model.VacantSeats;
import com.railway.utils.CLASS;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VacantSeatsRepository extends JpaRepository<VacantSeats, Long> {

    int countByTrainJourneyAndClassCode(TrainJourney trainJourney, CLASS classCode);

    List<VacantSeats> getVacantSeatsByTrainJourneyAndClassCode(TrainJourney trainJourney, CLASS classCode);
}
