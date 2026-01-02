package com.railway.dto;

import com.railway.model.TrainOfferedClasses;
import lombok.Data;

@Data
public class ClassInfoData {
    private String className;
    private Integer coaches;

    public static ClassInfoData makeClassInfoData(TrainOfferedClasses classes){
        ClassInfoData classInfoData = new ClassInfoData();
        classInfoData.className = classes.getClassCode().name();
        classInfoData.coaches = classes.getCoachCount();
        return classInfoData;
    }
}
