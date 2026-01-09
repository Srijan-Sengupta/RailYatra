package com.railway.model;

import com.railway.utils.TRAIN_STATUS;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDate;


@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table
public class TrainJourney implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    private TRAIN_STATUS status;

    private Boolean isChartPrepared;

    @ManyToOne
    @JoinColumn(name = "train_number")
    private Train train;
}
