package com.railway.dto;

import com.railway.model.Train;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
public class TrainAdditionRequest implements Serializable {
    private Integer trainId;
    private String trainName;
    private Byte weekMask;
    private String scheduleType;
    private LocalDate scheduleDates;
    private Map<String, Integer> classes = new HashMap<>();
    private List<TrainRouteRequest> stations = new ArrayList<>();

    public Train getTrain(){
        Train train = new Train();
        train.setNumber(trainId);
        train.setName(trainName);
        train.setWeekMask(weekMask);
        train.setSchedulePref(scheduleType.trim().equalsIgnoreCase("always"));
        train.setSchedule(scheduleDates);
        return train;
    }

}
