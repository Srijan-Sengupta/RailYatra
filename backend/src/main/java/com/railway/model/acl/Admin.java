package com.railway.model.acl;

import com.railway.model.Users;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Entity
@Data
@Table
@AllArgsConstructor
@NoArgsConstructor
public class Admin implements Serializable {
    @Id
    private String userId;

    @MapsId
    @OneToOne
    @NotNull
    @JoinColumn(name = "users_id")
    private Users users;
}
