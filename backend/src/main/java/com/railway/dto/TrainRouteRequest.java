package com.railway.dto;

import com.railway.model.TrainRoute;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalTime;

@Data
public class TrainRouteRequest implements Serializable {
    private Integer order;
    private LocalTime departureTime;
    private LocalTime arrivalTime;
    private Double distanceFromSource;
    private String stationCode;
    private Integer day;



    public TrainRoute getTrainRoute() {
        TrainRoute trainRoute = new TrainRoute();
        trainRoute.setStationOrder(order);
        trainRoute.setDepartureTime(departureTime);
        trainRoute.setArrivalTime(arrivalTime);
        trainRoute.setDistanceFromSrc(distanceFromSource);
        trainRoute.setDay(day);
        return trainRoute;
    }
}
