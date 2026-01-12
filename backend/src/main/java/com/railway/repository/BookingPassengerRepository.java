package com.railway.repository;

import com.railway.model.BookingPassenger;
import com.railway.model.TrainJourney;
import com.railway.utils.CLASS;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookingPassengerRepository extends JpaRepository<BookingPassenger, Long> {
    @Query("SELECT bp FROM BookingPassenger bp " +
            "JOIN bp.ticket t " +
            "WHERE t.trainJourney = :journey " +
            "AND t.classCode = :classCode " +
            "AND bp.bookingStatus = 'WAITING'")
    List<BookingPassenger> getWaitingQueue(@Param("journey") TrainJourney trainJourney, @Param("classCode") CLASS classCode);

    List<BookingPassenger> findBookingPassengersByTicket_TrainJourney(TrainJourney ticketTrainJourney);
}
