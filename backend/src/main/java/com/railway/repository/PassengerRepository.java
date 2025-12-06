package com.railway.repository;

import com.railway.model.User;
import com.railway.model.acl.Passengers;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PassengerRepository extends JpaRepository<Passengers, String> {
    public Optional<Passengers> findByUser_id(String user_id);
}
