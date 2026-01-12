package com.railway.repository;

import com.railway.model.Ticket;
import com.railway.model.TrainJourney;
import com.railway.model.Users;
import com.railway.utils.CLASS;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    // Count total passengers booked (CONFIRMED) for a specific journey and class
    @Query("SELECT COUNT(bp) FROM BookingPassenger bp " +
            "JOIN bp.ticket t " +
            "WHERE t.trainJourney = :journey " +
            "AND t.classCode = :classCode " +
            "AND bp.bookingStatus = 'CONFIRMED'")
    Long countConfirmedSeats(@Param("journey") TrainJourney journey, @Param("classCode") CLASS classCode);

    // Find the highest seat number assigned for this journey and class
    @Query("SELECT COALESCE(MAX(bp.statusNumber), 0) FROM BookingPassenger bp " +
            "JOIN bp.ticket t " +
            "WHERE t.trainJourney = :journey " +
            "AND t.classCode = :classCode " +
            "AND bp.bookingStatus = 'CONFIRMED' "
    )
    Integer findMaxSeatNumber(@Param("journey") TrainJourney journey, @Param("classCode") CLASS classCode);

    // Find the highest waiting status number for this journey and class
    @Query("SELECT COALESCE(MAX(bp.statusNumber), 0) FROM BookingPassenger bp " +
            "JOIN bp.ticket t " +
            "WHERE t.trainJourney = :journey " +
            "AND t.classCode = :classCode " +
            "AND bp.bookingStatus = 'WAITING' "
    )
    Integer findMaxWaitingStatusNumber(@Param("journey") TrainJourney journey, @Param("classCode") CLASS classCode);

    List<Ticket> findTicketsByBookingUser(Users bookingUser);

    Optional<Ticket> findTicketsByBookingUserAndPnrNumber(Users bookingUser, Long pnrNumber);

    Optional<Ticket> getTicketByPnrNumber(Long pnrNumber);
}