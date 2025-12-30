package com.railway.repository;

import com.railway.model.acl.Passengers;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PassengerRepository extends JpaRepository<Passengers, String> {
}
