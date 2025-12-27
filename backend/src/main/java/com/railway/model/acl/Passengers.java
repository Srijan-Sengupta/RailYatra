package com.railway.model.acl;

import com.railway.model.Users;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Entity
@Data
@Table
@NoArgsConstructor
@AllArgsConstructor
public class Passengers implements Serializable {

    @Id
    private String userId;

    @MapsId
    @OneToOne
    @JoinColumn(name="users_id")
    @NotNull
    private Users users;

    private Integer age;
    @NotBlank
    private String gender;
    private Integer pnr_count;
}
