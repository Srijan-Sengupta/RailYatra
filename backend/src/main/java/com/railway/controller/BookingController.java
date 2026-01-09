package com.railway.controller;

import com.railway.dto.ApiResponse;
import com.railway.dto.BookingRequest;
import com.railway.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/booking")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @PreAuthorize("hasAnyRole('PASSENGER', 'AGENT')")
    public ResponseEntity<?> bookTicket(@RequestBody BookingRequest bookingRequest) {
        try {
            long pnr = bookingService.bookTicket(bookingRequest);
            return ResponseEntity.ok("{\"message\": \"Booking Successful\", \"pnr\": \"" + pnr + "\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }
}