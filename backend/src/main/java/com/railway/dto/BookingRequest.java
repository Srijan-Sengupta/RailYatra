package com.railway.dto;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class BookingRequest {
    private String username;
    private int trainId;
    private String sourceCode;
    private String destCode;
    private LocalDate date;
    private String classCode;
    private List<PassengerDetails> passengers;
}