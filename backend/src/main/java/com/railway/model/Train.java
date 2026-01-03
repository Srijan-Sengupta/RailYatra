package com.railway.model;

import jakarta.persistence.*;
import lombok.*;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.List;

@Entity
@Data
@Table
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Train implements Serializable {
    @Id
    @EqualsAndHashCode.Include
    private int number;
    private String name;
    private byte weekMask;
    private boolean schedulePref;
    private LocalDate schedule;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "train")
    @ToString.Exclude
    private List<TrainOfferedClasses> classes;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "appearingTrain")
    @ToString.Exclude
    private List<TrainRoute> trainRoutes;
}