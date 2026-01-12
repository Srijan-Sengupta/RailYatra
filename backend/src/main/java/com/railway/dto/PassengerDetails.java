package com.railway.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.annotation.Nullable;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PassengerDetails {
    // for request only
    @Nullable
    private String bookingPassengerID;
    @Nullable
    private String name;
    @Nullable
    private Integer age;
    @Nullable
    private String gender;
    @Nullable
    private String idType;

    // for response only

    @Nullable
    private String status;
    @Nullable
    private String coachName;
    @Nullable
    private Integer statusNumber; // Seat number if CONFIRMED or else  WAITING number
}