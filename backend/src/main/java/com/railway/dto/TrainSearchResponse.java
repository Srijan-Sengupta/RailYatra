package com.railway.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class TrainSearchResponse {
    private String message;
    private List<TrainDTO> trains;
}
