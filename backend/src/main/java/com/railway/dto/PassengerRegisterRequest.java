package com.railway.dto;

import com.railway.model.User;
import com.railway.model.acl.Passengers;
import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PassengerRegisterRequest {

    @NotBlank
    @Email
    @Column(unique = true)
    private String username;

    @NotBlank
    private String password;

    @NotBlank
    @Column(unique = true)
    private String phone;

    @NotBlank
    private String role;

    private int consecutive_fail_attempt;
    private String name;
    private String account_status;
    private Integer age;
    private String gender;
    
    public User getUser() {
        User newUser = new User();
        newUser.setUsername(this.getUsername());
        newUser.setRole(this.getRole());
        newUser.setPhone(this.getPhone());
        newUser.setConsecutive_fail_attempt(0);
        newUser.setName(this.getName());
        newUser.setAccount_status("ACTIVE");
        newUser.setPassword(this.getPassword());
        return newUser;
    }

    public Passengers getPassengers() {
        Passengers newPassengers = new Passengers();
        newPassengers.setAge(this.age);
        newPassengers.setGender(this.gender);
        return newPassengers;
    }
}
