package com.railway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Entity
@Table
@AllArgsConstructor
@NoArgsConstructor
public class Cancellation implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @CreationTimestamp
    @Temporal(value = TemporalType.TIMESTAMP)
    private LocalDateTime creationTime;

    private String type;

    @OneToOne
    @JoinColumn(name = "booked_passenger")
    private BookingPassenger bookedPassenger;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(referencedColumnName = "pnrNumber")
    private Ticket ticket;
}
