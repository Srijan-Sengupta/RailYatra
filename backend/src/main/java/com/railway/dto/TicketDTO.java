package com.railway.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class TicketDTO {
    private Long pnr;
    private LocalDate boardingDate;
    private TrainDTO train;
    private TrainRouteDTO from;
    private TrainRouteDTO to;
    private Double fareAmount;
    private LocalDateTime bookingTime;
    private String classCode;
    private List<PassengerDetails> passengerDetails;
}
