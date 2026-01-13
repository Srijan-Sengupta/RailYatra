package com.railway.controller;

import com.railway.dto.ApiResponse;
import com.railway.model.Users;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {


    @GetMapping
    public ResponseEntity<ApiResponse> getProfile(Authentication auth){
        try{
            Users user = (Users) auth.getPrincipal();
            user.setPassword(null);
            user.setAccountStatus(null);
            user.setId(null);
            user.setConsecutiveFailAttempt(0);
            return ResponseEntity.ok(ApiResponse.builder()
                    .data(user)
                    .build()
            );
        }catch (ClassCastException e){
            return ResponseEntity.badRequest().body(ApiResponse.builder().message("Unauthorized access please login again").build());
        }catch (Exception e){
            return ResponseEntity.badRequest().body(ApiResponse.builder().message(e.getMessage()).build());
        }
    }
}
