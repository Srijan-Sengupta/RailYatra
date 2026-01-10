package com.railway.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.railway.model.TrainRoute;
import jakarta.annotation.Nullable;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalTime;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class TrainRouteDTO implements Serializable {
    private Integer order;
    private String departureTime;
    private String arrivalTime;
    private Double distanceFromSource;
    private String stationCode;
    @Nullable
    private String stationName;
    private Integer day;

    public static TrainRouteDTO makeTrainRouteDTO(TrainRoute trainRoute) {
        TrainRouteDTO trainRouteDTO = new TrainRouteDTO();
           trainRouteDTO.order = trainRoute.getStationOrder();
            trainRouteDTO.departureTime = trainRoute.getDepartureTime()==null?"":trainRoute.getDepartureTime().toString();
            trainRouteDTO.arrivalTime = trainRoute.getArrivalTime()==null?"":trainRoute.getArrivalTime().toString();
            trainRouteDTO.distanceFromSource = trainRoute.getDistanceFromSrc();
            trainRouteDTO.stationCode = trainRoute.getStation().getCode();
            trainRouteDTO.day = trainRoute.getDay();
        trainRouteDTO.stationName = trainRoute.getStation().getName();
            return trainRouteDTO;
    }

    @JsonIgnore
    public TrainRoute getTrainRoute() {
        TrainRoute trainRoute = new TrainRoute();
        trainRoute.setStationOrder(order);
        if (departureTime != null && !departureTime.isBlank()) {
            trainRoute.setDepartureTime(LocalTime.parse(departureTime));
        }

        if (arrivalTime != null && !arrivalTime.isBlank()) {
            trainRoute.setArrivalTime(LocalTime.parse(arrivalTime));
        }
        trainRoute.setDistanceFromSrc(distanceFromSource);
        trainRoute.setDay(day);
        return trainRoute;
    }
}
