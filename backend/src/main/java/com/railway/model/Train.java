package com.railway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.List;

@Entity
@Data
@Table
@NoArgsConstructor
@AllArgsConstructor
public class Train implements Serializable {
    @Id
    private int number;
    private String name;
    private byte weekMask;
    private boolean schedulePref;
    private LocalDate schedule;

    @OneToMany(cascade = CascadeType.PERSIST, mappedBy = "train")
    private List<TrainOfferedClasses> classes;

    @OneToMany(cascade = CascadeType.PERSIST, mappedBy = "appearingTrain")
    private List<TrainRoute> trainRoutes;
}