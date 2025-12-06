package com.railway.controller;

import com.railway.dto.LoginRequest;
import com.railway.dto.PassengerRegisterRequest;
import com.railway.model.User;
import com.railway.model.acl.Passengers;
import com.railway.repository.PassengerRepository;
import com.railway.repository.UserRepository;
import com.railway.security.JWTUtil;
import com.railway.service.AuthService;
import com.railway.service.ROLE;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody PassengerRegisterRequest registerRequest){
        if(registerRequest.getRole().equals(ROLE.PASSENGER.toString()))
            return authService.registerPassenger(registerRequest);
        return ResponseEntity.badRequest().body("TODO");
    }
    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginRequest request){
        if(request.getRole().equals(ROLE.PASSENGER.toString()))
            return authService.loginPassenger(request);
        return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }
   /* @PostMapping("/privileged/login")
    public String privilegedLogin(@RequestBody PrivilegedUser privilegedUser){
        Optional<PrivilegedUser> optionalUser = privilegedUserRepository.findByUsername(privilegedUser.getUsername());
        if(optionalUser.isPresent() && passwordEncoder.matches(privilegedUser.getPassword(), optionalUser.get().getPassword()) && (ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.RAILWAY_STAFF) || ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.ADMIN) || ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.TICKET_CHECKING_STAFF))) {
            return jwtUtil.generateToken(privilegedUser.getUsername(), ROLE.valueOf(optionalUser.get().getRole()));
        }
        return "Invalid username or password";
    }*/
}
