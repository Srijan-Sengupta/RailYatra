package com.railway.model;

import com.railway.utils.CLASS;
import jakarta.annotation.Nullable;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@Table
@AllArgsConstructor
@NoArgsConstructor
public class VacantSeats {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer seatNumber;
    private String coachName;
    @Nullable
    private Integer sequenceNumber; // NOTE: only if required...

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "journey")
    private TrainJourney trainJourney;

    @Enumerated(value = EnumType.STRING)
    private CLASS classCode;

    @ManyToOne
    @JoinColumn(name = "source")
    private Station srcStation;

    @ManyToOne
    @JoinColumn(name = "destination")
    private Station destStation;
}
