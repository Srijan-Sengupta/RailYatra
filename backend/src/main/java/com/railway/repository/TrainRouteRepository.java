package com.railway.repository;

import com.railway.model.Station;
import com.railway.model.Train;
import com.railway.model.TrainRoute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TrainRouteRepository extends JpaRepository<TrainRoute,Long> {

    Optional<TrainRoute> getTrainRouteByStationAndAppearingTrain(Station station, Train appearingTrain);
}
