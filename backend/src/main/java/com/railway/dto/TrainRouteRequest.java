package com.railway.dto;

import com.railway.model.TrainRoute;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalTime;

@Data
public class TrainRouteRequest implements Serializable {
    private Integer station_order;
    private LocalTime departure_time;
    private LocalTime arrival_time;
    private Double distance_from_src;
    private String station_code;



    public TrainRoute getTrainRoute() {
        TrainRoute trainRoute = new TrainRoute();
        trainRoute.setStationOrder(station_order);
        trainRoute.setDepartureTime(departure_time);
        trainRoute.setArrivalTime(arrival_time);
        trainRoute.setDistanceFromSrc(distance_from_src);
        return trainRoute;
    }
}
