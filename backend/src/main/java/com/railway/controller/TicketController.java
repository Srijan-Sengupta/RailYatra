package com.railway.controller;

import com.railway.dto.*;
import com.railway.model.Ticket;
import com.railway.repository.TrainRouteRepository;
import com.railway.service.BookingService;
import com.railway.service.TrainService;
import com.railway.utils.BOOKING_STATUS;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/tickets")
public class TicketController {
    private final BookingService bookingService;
    private final TrainService trainService;
    private final TrainRouteRepository trainRouteRepository;

    @GetMapping
    public ResponseEntity<ApiResponse> getAllTickets(Authentication auth) {
        List<Long> pnrs = bookingService.listMyTickets(auth);
        if (!pnrs.isEmpty())
            return ResponseEntity.ok(ApiResponse.builder().data(pnrs).build());
        return ResponseEntity.badRequest().body(ApiResponse.builder().message("No Bookings Found").data(null).build());
    }

    @PreAuthorize("hasAnyRole(T(com.railway.utils.ROLE).PASSENGER, T(com.railway.utils.ROLE).AGENT)")
    @GetMapping("/download")
    public ResponseEntity<ApiResponse> downloadTicket(Authentication auth, @RequestParam Long pnrNumber) {
        try {
            Ticket ticketEntity = bookingService.getTicket(auth, pnrNumber).orElseThrow(
                    () -> new Exception("Incorrect PNR Number or You are not authorized to download ticket")
            );
            TicketDTO ticket = TicketDTO.builder()
                    .pnr(pnrNumber)
                    .boardingDate(trainService.calculateDate(ticketEntity.getTrainJourney().getTrain(), ticketEntity.getSourceStation(), ticketEntity.getTrainJourney().getDate()))
                    .train(TrainDTO.makeTrainDTO(ticketEntity.getTrainJourney().getTrain()))
                    .from(TrainRouteDTO.makeTrainRouteDTO(trainRouteRepository.getTrainRouteByStationAndAppearingTrain(ticketEntity.getSourceStation(), ticketEntity.getTrainJourney().getTrain()).orElseThrow(() -> new IllegalArgumentException("The train does not exist for the station"))))
                    .to(TrainRouteDTO.makeTrainRouteDTO(trainRouteRepository.getTrainRouteByStationAndAppearingTrain(ticketEntity.getDestStation(), ticketEntity.getTrainJourney().getTrain()).orElseThrow(() -> new IllegalArgumentException("The train does not exist for the station"))))
                    .fareAmount(ticketEntity.getFareAmount())
                    .bookingTime(ticketEntity.getCreateTime())
                    .classCode(ticketEntity.getClassCode().name())
                    .passengerDetails(
                            ticketEntity.getBookingPassenger().stream()
                                    .filter(bookingPassenger -> !bookingPassenger.getBookingStatus().equals(BOOKING_STATUS.CANCELLED))
                                    .map(
                                    bookingPassenger -> PassengerDetails.builder()
                                            .name(bookingPassenger.getName())
                                            .age(bookingPassenger.getAge())
                                            .gender(bookingPassenger.getGender())
                                            .idType(bookingPassenger.getIdType())
                                            .status(bookingPassenger.getBookingStatus().name())
                                            .coachName(bookingPassenger.getCoach())
                                            .statusNumber(bookingPassenger.getBookingStatus().equals(BOOKING_STATUS.WAITING) ? bookingPassenger.getStatusNumber() : bookingPassenger.getSeatNumber())
                                            .build()
                            ).toList()
                    )
                    .build();
            if (ticket.getPassengerDetails().size() <= 0){
                return ResponseEntity.badRequest().body(ApiResponse.builder().message("No passengers found").data(ticket).build());
            }
            return ResponseEntity.ok(ApiResponse.builder().data(ticket).build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse> getTicketStatus(@RequestParam Long pnrNumber) {
        try {
            Ticket ticketEntity = bookingService.getTicket(pnrNumber).orElseThrow(
                    () -> new IllegalArgumentException("Incorrect PNR Number")
            );
            TicketDTO ticket = TicketDTO.builder()
                    .pnr(pnrNumber)
                    .boardingDate(trainService.calculateDate(ticketEntity.getTrainJourney().getTrain(), ticketEntity.getSourceStation(), ticketEntity.getTrainJourney().getDate()))
                    .train(TrainDTO.makeTrainDTO(ticketEntity.getTrainJourney().getTrain()))
                    .from(TrainRouteDTO.makeTrainRouteDTO(trainRouteRepository.getTrainRouteByStationAndAppearingTrain(ticketEntity.getSourceStation(), ticketEntity.getTrainJourney().getTrain()).orElseThrow(() -> new IllegalArgumentException("The train does not exist for the station"))))
                    .to(TrainRouteDTO.makeTrainRouteDTO(trainRouteRepository.getTrainRouteByStationAndAppearingTrain(ticketEntity.getDestStation(), ticketEntity.getTrainJourney().getTrain()).orElseThrow(() -> new IllegalArgumentException("The train does not exist for the station"))))
                    .fareAmount(ticketEntity.getFareAmount())
                    .classCode(ticketEntity.getClassCode().name())
                    .passengerDetails(
                            ticketEntity.getBookingPassenger().stream().map(
                                    bookingPassenger -> PassengerDetails.builder()
                                            .age(bookingPassenger.getAge())
                                            .gender(bookingPassenger.getGender())
                                            .status(bookingPassenger.getBookingStatus().name())
                                            .coachName(bookingPassenger.getCoach())
                                            .statusNumber(bookingPassenger.getBookingStatus().equals(BOOKING_STATUS.WAITING) ? bookingPassenger.getStatusNumber() : bookingPassenger.getSeatNumber())
                                            .build()
                            ).toList()
                    )
                    .build();
            return ResponseEntity.ok(ApiResponse.builder().data(ticket).build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }

    @GetMapping("/passengers")
    public ResponseEntity<ApiResponse> getPassengers(Authentication auth, @RequestParam Long pnrNumber) {
        try {
            Ticket ticketEntity = bookingService.getTicket(auth, pnrNumber).orElseThrow(() -> new IllegalArgumentException("Incorrect PNR Number"));
            return ResponseEntity.ok(
                    ApiResponse.builder()
                            .data(
                                    ticketEntity.getBookingPassenger().stream()
                                            .filter(bookingPassenger -> !bookingPassenger.getBookingStatus().equals(BOOKING_STATUS.CANCELLED))
                                            .map(
                                            bookingPassenger ->
                                                    PassengerDetails.builder().bookingPassengerID(bookingPassenger.getId())
                                                            .name(bookingPassenger.getName())
                                                            .age(bookingPassenger.getAge())
                                                            .gender(bookingPassenger.getGender())
                                                            .build()
                                    ).toList()
                            )
                            .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }

    @DeleteMapping("/cancel")
    public ResponseEntity<ApiResponse> cancelTicket(Authentication auth, @RequestBody TicketDTO ticketDTO) {
        try {
            bookingService.cancelTicket(
                    auth,
                    ticketDTO.getPnr(),
                    ticketDTO.getPassengerDetails().stream().map(PassengerDetails::getBookingPassengerID).toList()
            );
            return ResponseEntity.ok(ApiResponse.builder().message("Ticket Cancelled").build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }
}
