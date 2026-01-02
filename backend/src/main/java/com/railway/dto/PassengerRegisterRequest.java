package com.railway.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.railway.model.Users;
import com.railway.model.acl.Passengers;
import jakarta.persistence.Column;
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

    @JsonIgnore
    public Users getUser() {
        Users newUsers = new Users();
        newUsers.setUsername(this.getUsername());
        newUsers.setRole(this.getRole());
        newUsers.setPhone(this.getPhone());
        newUsers.setConsecutiveFailAttempt(0);
        newUsers.setName(this.getName());
        newUsers.setAccountStatus("ACTIVE");
        newUsers.setPassword(this.getPassword());
        return newUsers;
    }

    public Passengers getPassengers() {
        Passengers newPassengers = new Passengers();
        newPassengers.setAge(this.age);
        newPassengers.setGender(this.gender);
        return newPassengers;
    }
}
