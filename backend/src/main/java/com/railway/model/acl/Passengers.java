package com.railway.model.acl;

import com.railway.model.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Entity
@Data
@Table(name = "passengers")
@NoArgsConstructor
@AllArgsConstructor
public class Passengers implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @OneToOne
    @JoinColumn(name="user_id")
    @NotNull
    private User user;

    private Integer age;
    @NotBlank
    private String gender;
    private Integer pnr_count;
}
