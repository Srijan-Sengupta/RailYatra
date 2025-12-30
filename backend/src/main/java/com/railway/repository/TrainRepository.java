package com.railway.repository;

import com.railway.model.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TrainRepository extends JpaRepository<Train,Long> {
    @Query(
            value = "SELECT * FROM train t WHERE (t.week_mask & :flag) = :flag AND (t.schedule_pref)",
            nativeQuery = true
    )
    public List<Train> findTrainsBySchedule_prefIsTrueAndWeek_mask(@Param("flag") int week_mask);

    Optional<Train> getTrainByNumber(int number);
    boolean existsTrainByNumber(int number);
}
