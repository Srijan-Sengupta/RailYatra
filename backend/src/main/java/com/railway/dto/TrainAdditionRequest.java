package com.railway.dto;

import com.railway.model.Train;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
public class TrainAdditionRequest implements Serializable {
    private String trainId;
    private String trainName;
    private Integer weekMask;
    private String scheduleType;
    private LocalDate scheduleDates;
    private List<ClassInfoData> classes = new ArrayList<>();
    private List<TrainRouteRequest> stations = new ArrayList<>();

    public Train getTrain(){
        Train train = new Train();
        train.setNumber(Integer.parseInt(trainId));
        train.setName(trainName);
        train.setWeekMask(weekMask.byteValue());
        train.setSchedulePref(scheduleType.trim().equalsIgnoreCase("always"));
        train.setSchedule(scheduleDates);
        return train;
    }

}
