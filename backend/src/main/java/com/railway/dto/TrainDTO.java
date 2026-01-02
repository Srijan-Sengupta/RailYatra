package com.railway.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.railway.model.Train;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
public class TrainDTO implements Serializable {
    private String trainId;
    private String trainName;
    private Byte weekMask;
    private String scheduleType;
    private String scheduleDates;
    private List<ClassInfoData> classes = new ArrayList<>();
    private List<TrainRouteDTO> stations = new ArrayList<>();

    @JsonIgnore
    public Train getTrain(){
        Train train = new Train();
        train.setNumber(Integer.parseInt(trainId));
        train.setName(trainName);
        train.setWeekMask(weekMask);
        train.setSchedulePref(scheduleType.trim().equalsIgnoreCase("always"));
        if (scheduleDates != null && !scheduleDates.isBlank()) {
            train.setSchedule(LocalDate.parse(scheduleDates));
        } else {
            train.setSchedule(null);
        }
        return train;
    }

    public static TrainDTO makeTrainDTO(Train train){
        TrainDTO trainDTO = new TrainDTO();
            trainDTO.trainId = String.valueOf(train.getNumber());
            trainDTO.trainName = train.getName();
            trainDTO.weekMask = train.getWeekMask();
            trainDTO.scheduleType = (train.isSchedulePref())? "always":"never";
            trainDTO.scheduleDates = (train.getSchedule() == null)? "" : train.getSchedule().toString();
            trainDTO.classes = train.getClasses().stream().map(ClassInfoData::makeClassInfoData).toList();
            trainDTO.stations = train.getTrainRoutes().stream().map(TrainRouteDTO::makeTrainRouteDTO).toList();
        return trainDTO;
    }

}
