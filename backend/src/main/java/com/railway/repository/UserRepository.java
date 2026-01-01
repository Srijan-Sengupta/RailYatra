package com.railway.repository;
import com.railway.model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<Users, String> {
    Optional<Users> findByUsername(String email);
    boolean existsByUsername(String email);
    boolean existsByPhone(String phone);
}

