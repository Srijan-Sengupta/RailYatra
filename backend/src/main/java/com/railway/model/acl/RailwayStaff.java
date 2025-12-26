package com.railway.model.acl;

import com.railway.model.User;
import jakarta.annotation.Generated;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "railway_staff")
public class RailwayStaff implements Serializable { // TODO: Later
    @Id
    @OneToOne
    @JoinColumn(name="user_id")
    private User user_id;
}
