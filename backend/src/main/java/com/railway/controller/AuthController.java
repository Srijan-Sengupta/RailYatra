package com.railway.controller;

import com.railway.dto.LoginRequest;
import com.railway.dto.PassengerRegisterRequest;
import com.railway.service.AuthService;
import com.railway.utils.ROLE;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping(value = "/register", produces = "application/json")
    public ResponseEntity<String> register(@RequestBody PassengerRegisterRequest registerRequest){
        if(registerRequest.getRole().equals(ROLE.PASSENGER.toString()))
            return authService.registerPassenger(registerRequest);
        return ResponseEntity.badRequest().body("TODO");
    }

    @PostMapping(value = "/login", produces = "application/json")
    public ResponseEntity<String> login(@RequestBody LoginRequest request){
        if(request.getRole().equals(ROLE.PASSENGER.toString())
                || request.getRole().equals(ROLE.ADMIN.toString())
        )
            return authService.loginUser(request);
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
