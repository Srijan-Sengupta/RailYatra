package com.railway.repository;
import com.railway.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByUsername(String email);
    boolean existsByUsername(String email);
    boolean existsByPhone(String phone);
}

