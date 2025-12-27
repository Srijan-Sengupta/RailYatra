package com.railway.service;

import com.railway.dto.LoginRequest;
import com.railway.dto.PassengerRegisterRequest;
import com.railway.model.Users;
import com.railway.model.acl.Passengers;
import com.railway.repository.PassengerRepository;
import com.railway.repository.UserRepository;
import com.railway.security.JWTUtil;
import com.railway.utils.ROLE;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {
    @Autowired
    private  UserRepository userRepository;
    @Autowired
    private  PassengerRepository passengerRepository;
    @Autowired
    private  PasswordEncoder passwordEncoder;
    @Autowired
    private  JWTUtil jwtUtil;


    public ResponseEntity<String> registerPassenger(PassengerRegisterRequest registerRequest){
        registerRequest.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        if(userRepository.findByUsername(registerRequest.getUsername()).isPresent()){
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("{ \"message\":\"User already exists\"}");
        }
        if(registerRequest.getRole().equals(ROLE.PASSENGER.toString())){
            try {
                Users newUsers = registerRequest.getUser();
                userRepository.save(newUsers);
                Passengers passengers = registerRequest.getPassengers();
                passengers.setUsers(newUsers);
                passengerRepository.save(passengers);
                return ResponseEntity.ok("{ \"message\":\"User registered successfully\"}");
            }catch (DataIntegrityViolationException e){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("{\"message\": \"The provided phone number already exists\"}");
            }catch (Exception e){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("{\"message\": \"" + e.getMessage().replaceAll("\"", " ").replaceAll("\n", " ") + "\"}");
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("{ \"message\":\"Illegal Role\"}");
    }

    public ResponseEntity<String> loginUser(LoginRequest req){
        Optional<Users> optionalUser = userRepository.findByUsername(req.getUsername());
        if(optionalUser.isPresent()
                && passwordEncoder.matches(req.getPassword(), optionalUser.get().getPassword())
                && (optionalUser.get().getRole()).equals(req.getRole())) {
            return ResponseEntity.ok(
                    "{ \"token\": \""
                            + jwtUtil.generateToken(req.getUsername(), ROLE.valueOf(optionalUser.get().getRole()))
                            + "\", \"message\": \"Login successfully\"}");
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("{\"message\": \"Invalid username or password\"}");
    }
}
