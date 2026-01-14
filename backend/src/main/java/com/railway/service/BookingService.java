package com.railway.service;

import com.railway.dto.BookingRequest;
import com.railway.model.*;
import com.railway.repository.*;
import com.railway.utils.BOOKING_STATUS;
import com.railway.utils.CLASS;
import com.railway.utils.PAYMENT_STATUS;
import com.railway.utils.SEAT_STATUS;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.util.Pair;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final TicketRepository ticketRepository;
    private final TrainJourneyRepository trainJourneyRepository;
    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final TrainService trainService;
    private final TrainOfferedClassesRepository trainOfferedClassesRepository;
    private final VacantSeatsRepository vacantSeatsRepository;
    private final BookingPassengerRepository bookingPassengerRepository;
    private final CancellationRepository cancellationRepository;

    @Transactional
    public Long bookTicket(BookingRequest request) throws Exception {
        Train bookingTrain = trainRepository.getTrainByNumber(request.getTrainId()).orElseThrow(() -> new Exception("No such train exists check the provided train number"));
        TrainJourney journey = trainJourneyRepository.getTrainJourneyByTrainAndDate(bookingTrain, request.getDate())
                .orElseThrow(() -> new IllegalArgumentException("No such train journey exists check the provided train journey date"));

        Station srcStation = stationRepository.findByCode(request.getSourceCode()).orElseThrow(() -> new IllegalArgumentException("No such station"));
        Station destStation = stationRepository.findByCode(request.getDestCode()).orElseThrow(() -> new IllegalArgumentException("No such station"));

        double fare = trainService.calculateFare(request.getTrainId(), request.getSourceCode(), request.getDestCode(), request.getClassCode(), request.getDate().toString());

        Payment payment = new Payment();
        payment.setStatus(PAYMENT_STATUS.SUCCESS);
        payment.setMethod("ONLINE");
        payment.setAmount(fare * request.getPassengers().size());
        payment.setDetails("Booking for " + request.getUsername());
        paymentRepository.save(payment);

        List<Pair<SEAT_STATUS, Integer>> seats = seatAlloc(journey, CLASS.valueOf(request.getClassCode()), request.getPassengers().size());
        List<BookingPassenger> passengers = new ArrayList<>();

        Ticket ticket = new Ticket();
        ticket.setPayment(payment);
        ticket.setBookingUser(userRepository.findByUsername(request.getUsername()).orElseThrow(() ->
                new IllegalArgumentException("No such user")
        ));
        ticket.setTotalBooked(request.getPassengers().size());
        CLASS c = CLASS.valueOf(request.getClassCode());
        ticket.setClassCode(c);
        ticket.setSourceStation(srcStation);
        ticket.setDestStation(destStation);
        for (int i = 0; i < request.getPassengers().size(); i++) {
            BookingPassenger passenger = new BookingPassenger();
            passenger.setAge(request.getPassengers().get(i).getAge());
            passenger.setBookingStatus(seats.get(i).getFirst().equals(SEAT_STATUS.AVAILABLE) ? BOOKING_STATUS.CONFIRMED : BOOKING_STATUS.WAITING);
            passenger.setName(request.getPassengers().get(i).getName());
            passenger.setGender(request.getPassengers().get(i).getGender());
            passenger.setSeatNumber(seats.get(i).getFirst().equals(SEAT_STATUS.AVAILABLE) ? c.findSeatNumber(seats.get(i).getSecond()) : 0);
            passenger.setCoach(seats.get(i).getFirst().equals(SEAT_STATUS.AVAILABLE) ? c.find_coach(seats.get(i).getSecond()) : null);
            passenger.setStatusNumber(seats.get(i).getSecond());
            passenger.setIdType(request.getPassengers().get(i).getIdType());
            passenger.setTicket(ticket);
            passengers.add(passenger);
        }
        ticket.setBookingPassenger(passengers);
        ticket.setFareAmount(fare * request.getPassengers().size());
        ticket.setTrainJourney(journey);
        ticketRepository.save(ticket);
        return ticket.getPnrNumber();
    }

    public List<Pair<SEAT_STATUS, Integer>> seatAlloc(TrainJourney trainJourney, CLASS seatClass, int count) throws Exception {
        List<Pair<SEAT_STATUS, Integer>> pairs = new ArrayList<>();
        Pair<SEAT_STATUS, Integer> avail = trainService.getAvailability(trainJourney.getTrain().getNumber(), seatClass.name(), trainJourney.getDate().toString());
        int maxSeat = ticketRepository.findMaxSeatNumber(trainJourney, seatClass);
        int totalSeat = seatClass.getSeats()
                * trainOfferedClassesRepository.getTrainOfferedClassesByTrainAndClassCode(
                trainJourney.getTrain(), seatClass).orElseThrow(
                () -> new IllegalArgumentException("That class does not exist in this train")).getCoachCount();

        List<VacantSeats> vacantSeats = vacantSeatsRepository.getVacantSeatsByTrainJourneyAndClassCode(trainJourney, seatClass);

        if (avail.getFirst().equals(SEAT_STATUS.WAITING))
            for (int i = 1; i <= count; i++)
                pairs.add(Pair.of(avail.getFirst(), avail.getSecond() + i));
        else if (count <= avail.getSecond() && avail.getFirst().equals(SEAT_STATUS.AVAILABLE)) {
            allocSeatsForSure(count, maxSeat, totalSeat, vacantSeats, pairs);
        } else if (count > avail.getSecond() && avail.getFirst().equals(SEAT_STATUS.AVAILABLE)) {
            int reqSeat = (avail.getSecond() - count) <= 0 ? avail.getSecond() : count;
            allocSeatsForSure(reqSeat, maxSeat, totalSeat, vacantSeats, pairs);
            for (int i = 1; i <= count - reqSeat; i++) {
                pairs.add(Pair.of(SEAT_STATUS.WAITING, i));
            }
        }
        if (pairs.size() != count) {
            throw new Exception("Not enough available seats allocated");
        }
        return pairs;
    }

    private void allocSeatsForSure(int count, int maxSeat, int totalSeat, List<VacantSeats> vacantSeats, List<Pair<SEAT_STATUS, Integer>> pairs) {
        if (maxSeat >= totalSeat) {
            for (VacantSeats seat : vacantSeats) {
                if (pairs.size() == count) {
                    break;
                }
                pairs.add(Pair.of(SEAT_STATUS.AVAILABLE, seat.getSeatNumber()));
                vacantSeatsRepository.delete(seat);
            }
        } else if (maxSeat + count <= totalSeat) {
            for (int i = 1; i <= count; i++) {
                pairs.add(Pair.of(SEAT_STATUS.AVAILABLE, maxSeat + i));
            }
        } else if (maxSeat + count > totalSeat) {
            int from_avail = totalSeat - maxSeat;

            for (int i = 1; i <= from_avail; i++) {
                pairs.add(Pair.of(SEAT_STATUS.AVAILABLE, maxSeat + i));
            }
            for (VacantSeats seat : vacantSeats) {
                if (pairs.size() == count) {
                    break;
                }
                pairs.add(Pair.of(SEAT_STATUS.AVAILABLE, seat.getSeatNumber()));
                vacantSeatsRepository.delete(seat);
            }
        }
    }

    public List<Long> listMyTickets(Authentication auth) {
        Users user = (Users) auth.getPrincipal();
        return ticketRepository.findTicketsByBookingUser(user).stream().map(Ticket::getPnrNumber).toList();
    }

    public Optional<Ticket> getTicket(Authentication auth, Long pnrNumber) {
        Users user = (Users) auth.getPrincipal();
        return ticketRepository.findTicketsByBookingUserAndPnrNumber(user, pnrNumber);
    }

    public Optional<Ticket> getTicket(Long pnrNumber) {
        return ticketRepository.getTicketByPnrNumber(pnrNumber);
    }

    @Transactional
    public void cancelTicket(Authentication auth, Long pnr, List<String> bookingPassengerID) throws Exception {
        Users user = (Users) auth.getPrincipal();
        Ticket ticket = ticketRepository.findTicketsByBookingUserAndPnrNumber(user, pnr)
                .orElseThrow(() -> new IllegalArgumentException("No such ticket found for the user"));

        List<BookingPassenger> passengersToCancel = ticket.getBookingPassenger().stream()
                .filter(bp -> bookingPassengerID.contains(bp.getId()))
                .toList();

        for (BookingPassenger passengerToC : passengersToCancel) {
            BOOKING_STATUS originalStatus = passengerToC.getBookingStatus();
            passengerToC.setBookingStatus(BOOKING_STATUS.CANCELLED);
            Cancellation cancellation = new Cancellation();
            cancellation.setBookedPassenger(passengerToC);
            cancellation.setType("TICKET");
            cancellation.setTicket(ticket);
            cancellationRepository.save(cancellation);
            bookingPassengerRepository.save(passengerToC);

            // Allocate from waiting:
            List<BookingPassenger> waitingList = bookingPassengerRepository.getWaitingQueue(ticket.getTrainJourney(), ticket.getClassCode());
            waitingList.sort(Comparator.comparing(BookingPassenger::getStatusNumber));

            if (originalStatus == BOOKING_STATUS.CONFIRMED) {
                if (waitingList.isEmpty()) {
                    VacantSeats vacantSeats = new VacantSeats();
                    vacantSeats.setTrainJourney(ticket.getTrainJourney());
                    vacantSeats.setSrcStation(ticket.getSourceStation());
                    vacantSeats.setDestStation(ticket.getDestStation());
                    vacantSeats.setSeatNumber(passengerToC.getSeatNumber());
                    vacantSeats.setCoachName(passengerToC.getCoach());
                    vacantSeats.setClassCode(ticket.getClassCode());
                    vacantSeatsRepository.save(vacantSeats);
                } else {
                    BookingPassenger toPromote = waitingList.get(0);
                    toPromote.setBookingStatus(BOOKING_STATUS.CONFIRMED);
                    toPromote.setSeatNumber(passengerToC.getSeatNumber());
                    toPromote.setCoach(passengerToC.getCoach());
                    toPromote.setStatusNumber(passengerToC.getStatusNumber());
                    bookingPassengerRepository.save(toPromote);

                    // Adjust the waiting list
                    for (int j = 1; j < waitingList.size(); j++) {
                        BookingPassenger wp = waitingList.get(j);
                        wp.setStatusNumber(wp.getStatusNumber() - 1);
                        bookingPassengerRepository.save(wp);
                    }
                }
            } else if (originalStatus == BOOKING_STATUS.WAITING) {
                // Adjust the waiting list
                int waitingNumber = passengerToC.getStatusNumber();
                for (BookingPassenger wp : waitingList) {
                    if (wp.getStatusNumber() > waitingNumber) {
                        wp.setStatusNumber(wp.getStatusNumber() - 1);
                        bookingPassengerRepository.save(wp);
                    }
                }
            }
        }

        double fareDeductionRate = trainService.calculateFare(
                ticket.getTrainJourney().getTrain().getNumber(),
                ticket.getSourceStation().getCode(),
                ticket.getDestStation().getCode(),
                ticket.getClassCode().name(),
                ticket.getTrainJourney().getDate().toString()
        );

        LocalTime now = LocalTime.now(Clock.system(ZoneId.of("IST")));
        LocalTime threshold = ticket.getTrainJourney().getTrain().getTrainRoutes().stream().filter(station -> station.getStationOrder()==1).findFirst().get().getDepartureTime().minusHours(12);

        if(now.isBefore(threshold))
            ticket.setFareAmount(ticket.getFareAmount() - 1.0 * fareDeductionRate * passengersToCancel.size());
        else
            ticket.setFareAmount(ticket.getFareAmount() - 0.5 * fareDeductionRate * passengersToCancel.size());
        ticketRepository.save(ticket);
    }
}