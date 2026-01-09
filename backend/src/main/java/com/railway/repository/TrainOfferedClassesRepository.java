package com.railway.repository;

import com.railway.model.Train;
import com.railway.model.TrainOfferedClasses;
import com.railway.utils.CLASS;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TrainOfferedClassesRepository extends JpaRepository<TrainOfferedClasses, Long> {

    Optional<TrainOfferedClasses> getTrainOfferedClassesByTrainAndClassCode(Train train, CLASS classCode);
}
