package com.railway.controller;

import com.railway.model.PrivilegedUser;
import com.railway.model.User;
import com.railway.repository.PrivilegedUserRepository;
import com.railway.repository.UserRepository;
import com.railway.security.JWTUtil;
import com.railway.service.ROLE;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository userRepository;
    private final PrivilegedUserRepository privilegedUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JWTUtil jwtUtil;

    @PostMapping("/register")
    public String register(@RequestBody User user){
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        if(userRepository.findByUsername(user.getUsername()).isPresent()){
            return "User already exists";
        }
        if(Arrays.stream(ROLE.values()).map(Enum::name).anyMatch(user.getRole()::equals)){
        userRepository.save(user);
        return "User registered successfully";
        }
        return "Illegal role";
    }
    @PostMapping("/login")
    public String login(@RequestBody User user){
        Optional<User> optionalUser = userRepository.findByUsername(user.getUsername());
        if(optionalUser.isPresent() && passwordEncoder.matches(user.getPassword(), optionalUser.get().getPassword()) && (ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.PASSENGER) || ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.AGENT))) {
            return jwtUtil.generateToken(user.getUsername(), ROLE.valueOf(optionalUser.get().getRole()));
        }
        return "Invalid username or password";
    }
    @PostMapping("/privileged/login")
    public String privilegedLogin(@RequestBody PrivilegedUser privilegedUser){
        Optional<PrivilegedUser> optionalUser = privilegedUserRepository.findByUsername(privilegedUser.getUsername());
        if(optionalUser.isPresent() && passwordEncoder.matches(privilegedUser.getPassword(), optionalUser.get().getPassword()) && (ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.RAILWAY_STAFF) || ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.ADMIN) || ROLE.valueOf(optionalUser.get().getRole()).equals(ROLE.TICKET_CHECKING_STAFF))) {
            return jwtUtil.generateToken(privilegedUser.getUsername(), ROLE.valueOf(optionalUser.get().getRole()));
        }
        return "Invalid username or password";
    }
}
