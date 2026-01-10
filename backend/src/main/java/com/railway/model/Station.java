package com.railway.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
    @JsonIgnore
    private List<TrainRoute> trainRoutes;
}
