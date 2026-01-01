package com.railway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.io.Serializable;
import java.time.LocalTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TrainRoute implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long routeId;
    private int stationOrder;
    private LocalTime arrivalTime;
    private LocalTime departureTime;

    private Integer day;
    private double distanceFromSrc;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "train_number")
    @ToString.Exclude
    private Train appearingTrain;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "station_id")
    private Station station;
}
