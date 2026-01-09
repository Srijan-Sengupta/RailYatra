package com.railway.controller;

import com.railway.dto.ApiResponse;
import com.railway.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/tickets")
public class TicketController {
    private final BookingService bookingService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAllTickets(Authentication auth) {
        List<Long> pnrs = bookingService.listMyTickets(auth);
        if (!pnrs.isEmpty())
            return ResponseEntity.ok(ApiResponse.builder().data(pnrs).build());
        return ResponseEntity.ok(ApiResponse.builder().message("No Bookings Found").data(null).build());
    }

//    @GetMapping
//    public ResponseEntity<ApiResponse> downloadTicket(Authentication auth, @RequestParam Long pnrNumber) {
//        return ResponseEntity.ok()
//    }
//
//    @GetMapping("/status")
//    public ResponseEntity<ApiResponse> getTicketStatus(@RequestParam Long pnrNumber) {
//
//    }
}
