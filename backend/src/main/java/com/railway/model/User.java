package com.railway.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "users", uniqueConstraints = {
        @UniqueConstraint(columnNames = "username"),
        @UniqueConstraint(columnNames = "phone")
})
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Integer age;
    private String gender;

    @NotBlank
    @Email
    private String username;
    @NotBlank
    private String phone;

    @NotBlank
    private String password;
    @NotBlank
    private String role; // Passenger, Agent

    // Agent-specific fields
    private String licenseId;
    private String agencyName;
    private String idProof;
}