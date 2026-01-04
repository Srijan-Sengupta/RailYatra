package com.railway.model;

import com.railway.utils.BOOKING_STATUS;
import com.railway.utils.CLASS;
import com.railway.utils.PNRGenerated;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@Table
@AllArgsConstructor
@NoArgsConstructor
public class Ticket implements Serializable {
    @Id
    @PNRGenerated
    private Long pnrNumber;

    private Integer totalBooked;
    private Double fareAmount;

    @Temporal(TemporalType.TIMESTAMP)
    @CreationTimestamp
    private LocalDateTime createTime;
    @Enumerated(EnumType.STRING)
    private BOOKING_STATUS bookingStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "class_code")
    private CLASS classCode;
    private String coach;
    private Integer statusNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_station", referencedColumnName = "code", nullable = false)
    private Station sourceStation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dest_station", referencedColumnName = "code", nullable = false)
    private Station destStation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "journey_id", nullable = false)
    @ToString.Exclude
    private TrainJourney trainJourney;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "booking_passenger")
    private List<BookingPassenger> bookingPassenger;

    @OneToOne
    private Payment payment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_user")
    private Users bookingUser;
}
