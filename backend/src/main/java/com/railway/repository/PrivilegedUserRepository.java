package com.railway.repository;

import com.railway.model.PrivilegedUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PrivilegedUserRepository extends JpaRepository<PrivilegedUser,Long> {
    Optional<PrivilegedUser> findByUsername(String username);
    void deleteByUsername(String username);
}
