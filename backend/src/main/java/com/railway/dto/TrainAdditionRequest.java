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
    private Integer trainNumber;
    private String trainName;
    private Byte week_mask;
    private Boolean schedule_pref;
    private LocalDate schedule_date;
    private Map<String, Integer> classes = new HashMap<>();
    private List<TrainRouteRequest> trainRouteRequests = new ArrayList<>();

    public Train getTrain(){
        Train train = new Train();
        train.setNumber(trainNumber);
        train.setName(trainName);
        train.setWeekMask(week_mask);
        train.setSchedulePref(schedule_pref);
        train.setSchedule(schedule_date);
        return train;
    }

}
