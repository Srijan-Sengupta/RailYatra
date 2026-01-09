package com.railway.model;

import com.railway.utils.BOOKING_STATUS;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.List;

@Data
@Entity
@Table
@AllArgsConstructor
@NoArgsConstructor
public class BookingPassenger implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String name;
    private Integer age;
    private String gender;
    private String idType;
    private int seatNumber;
    private String coach;
    private Integer statusNumber;
    @Enumerated(EnumType.STRING)
    @Column(name = "booking_status",nullable = false)
    private BOOKING_STATUS bookingStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(referencedColumnName = "pnrNumber", nullable = false)
    private Ticket ticket;

    @OneToMany(fetch = FetchType.LAZY)
    @JoinColumn(referencedColumnName = "id")
    private List<Cancellation> cancellations;
}
