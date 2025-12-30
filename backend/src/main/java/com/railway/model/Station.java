package com.railway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Table
@Entity
public class Station {
    private String name;
    @Id
    private String code;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "station")
    private List<TrainRoute> trainRoutes;
}
