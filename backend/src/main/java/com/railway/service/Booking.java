// backend/src/main/java/com/railway/service/Booking.java
package com.railway.service;

import com.railway.dto.BookingRequest;
import com.railway.dto.PassengerDetails;
import com.railway.model.*;
import com.railway.repository.*;
import com.railway.utils.BOOKING_STATUS;
import com.railway.utils.CLASS;
import com.railway.utils.PAYMENT_STATUS;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class Booking {

    private final TicketRepository ticketRepository;
    private final TrainJourneyRepository trainJourneyRepository;
    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;
    private final UserRepository userRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final PaymentRepository paymentRepository;

    @Transactional
    public ResponseEntity<?> bookTicket(BookingRequest request) {
        try {
            // 1. Validate User
            Users user = userRepository.findByUsername(request.getUsername())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            // 2. Fetch Train Journey
            Train train = trainRepository.getTrainByNumber(request.getTrainId())
                    .orElseThrow(() -> new IllegalArgumentException("Train not found"));

            // Note: Assuming findByTrainAndDate exists in repository or using Stream (efficient query preferred)
            TrainJourney journey = trainJourneyRepository.getTrainJourneyByTrainAndDate(train, request.getDate()).orElseThrow(() -> new IllegalArgumentException("Train Journey not found for the date"));

            // 3. Fetch Stations and Calculate Distance
            Station srcStation = stationRepository.findByCode(request.getSourceCode())
                    .orElseThrow(() -> new IllegalArgumentException("Source station not found"));
            Station destStation = stationRepository.findByCode(request.getDestCode())
                    .orElseThrow(() -> new IllegalArgumentException("Destination station not found"));

            TrainRoute srcRoute = trainRouteRepository.getTrainRouteByStationAndAppearingTrain(srcStation, train)
                    .orElseThrow(() -> new IllegalArgumentException("Source not on train route"));
            TrainRoute destRoute = trainRouteRepository.getTrainRouteByStationAndAppearingTrain(destStation, train)
                    .orElseThrow(() -> new IllegalArgumentException("Destination not on train route"));

            if (srcRoute.getStationOrder() >= destRoute.getStationOrder()) {
                throw new IllegalArgumentException("Invalid route: Source must be before destination");
            }

            double distance = destRoute.getDistanceFromSrc() - srcRoute.getDistanceFromSrc();
            CLASS classCode = CLASS.valueOf(request.getClassCode());

            // 4. Calculate Fare
            double totalFare = classCode.getFare_per_km() * distance * request.getPassengers().size();

            // 5. Check Availability
            long bookedCount = ticketRepository.countConfirmedSeats(journey, classCode) != null
                    ? ticketRepository.countConfirmedSeats(journey, classCode)
                    : 0;

            // Get Coach Count from Train
            int coachCount = train.getClasses().stream()
                    .filter(toc -> toc.getClassCode() == classCode)
                    .findFirst()
                    .map(TrainOfferedClasses::getCoachCount)
                    .orElse(0);

            long totalCapacity = (long) coachCount * classCode.getSeats();
            long availableSeats = totalCapacity - bookedCount;
            int seatsRequired = request.getPassengers().size();

            BOOKING_STATUS status;
            int currentStatusNumber = 0;

            if (availableSeats >= seatsRequired) {
                status = BOOKING_STATUS.CONFIRMED;
            } else if (availableSeats + classCode.getWl_limit() >= seatsRequired) {
                status = BOOKING_STATUS.WAITING;
                // Simple WL logic: start from 1
                currentStatusNumber = (int) (bookedCount - totalCapacity) + 1;
            } else {
                return ResponseEntity.badRequest().body("{\"message\": \"Seats not available\"}");
            }

            // 6. Create Payment Record (Simulated Success)
            Payment payment = new Payment();
            payment.setAmount(totalFare);
            payment.setMethod("ONLINE"); // Or from request
            payment.setStatus(PAYMENT_STATUS.SUCCESS);
            payment.setDetails("Booking for " + request.getUsername());
            paymentRepository.save(payment);

            // 7. Create Ticket
            Ticket ticket = new Ticket();
            ticket.setBookingUser(user);
            ticket.setTrainJourney(journey);
            ticket.setSourceStation(srcStation);
            ticket.setDestStation(destStation);
            ticket.setClassCode(classCode);
            ticket.setFareAmount(totalFare);
            ticket.setTotalBooked(seatsRequired);
            ticket.setBookingStatus(status);
            ticket.setPayment(payment);
            ticket.setStatusNumber(status == BOOKING_STATUS.WAITING ? currentStatusNumber : 0);

            // Determine Coach (Just taking the first available coach logic or "WL")
            ticket.setCoach(status == BOOKING_STATUS.CONFIRMED ? "CNF" : "WL");

            // 8. Create Passengers
            List<BookingPassenger> bookingPassengers = new ArrayList<>();

            // Fetch last assigned seat number to increment
            Integer maxSeat = ticketRepository.findMaxSeatNumber(journey, classCode);
            int nextSeat = (maxSeat != null) ? maxSeat + 1 : 1;

            for (PassengerDetails p : request.getPassengers()) {
                BookingPassenger bp = new BookingPassenger();
                bp.setName(p.getName());
                bp.setAge(p.getAge());
                bp.setGender(p.getGender());
                bp.setBookingStatus(status);
                bp.setTicket(ticket);

                if (status == BOOKING_STATUS.CONFIRMED) {
                    bp.setSeatNumber(nextSeat);
                    // Update Coach info based on seat number
                    // e.g. S1, S2 based on seat number
                    // ticket.setCoach(...) could be updated here if we want per-ticket coach info, 
                    // but usually ticket has one main coach or "Mixed". 
                    // We will rely on Passenger Seat Info.
                    nextSeat++;
                } else {
                    bp.setSeatNumber(0); // No seat for WL
                }

                bookingPassengers.add(bp);
            }
            ticket.setBookingPassenger(bookingPassengers);

            // 9. Save
            Ticket savedTicket = ticketRepository.save(ticket);

            return ResponseEntity.ok("{\"message\": \"Booking Successful\", \"pnr\": \"" + savedTicket.getPnrNumber() + "\"}");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("{\"message\": \"Booking Failed: " + e.getMessage() + "\"}");
        }
    }
}