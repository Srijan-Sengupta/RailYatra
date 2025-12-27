package com.railway.model.acl;

import com.railway.model.Users;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table
public class RailwayStaff implements Serializable { // TODO: Later
    @Id
    private String userId;

    @MapsId
    @OneToOne
    @JoinColumn(name="users_id")
    private Users users_id;
}
