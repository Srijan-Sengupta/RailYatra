package com.railway.repository;

import com.railway.model.Station;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StationRepository extends JpaRepository<Station, Long> {
    List<Station> findStationByNameLike(String name);
    Optional<Station> findByCode(String code);
}
