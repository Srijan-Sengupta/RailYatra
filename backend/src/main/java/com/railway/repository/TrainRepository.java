package com.railway.repository;

import com.railway.model.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TrainRepository extends JpaRepository<Train,Long> {
    @Query(
            value = """
        SELECT *\s
        FROM train t\s
        WHERE (t.week_mask & :dayMask) != 0
          AND t.schedule_pref = true
   \s""",
            nativeQuery = true
    )
    List<Train> findTrainsByDayAndIsScheduled(@Param("dayMask") int dayMask);

    boolean existsTrainByNumber(int number);

    Optional<Train> getTrainByNumber(int number);
}
