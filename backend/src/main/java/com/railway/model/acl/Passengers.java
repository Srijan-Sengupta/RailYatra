package com.railway.model.acl;

import com.railway.model.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serial;
import java.io.Serializable;

@Entity
@Data
@Table(name = "passengers")
@NoArgsConstructor
@AllArgsConstructor
public class Passengers implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @OneToOne
    @JoinColumn(name="user_id")
    private User user_id;

    @NotBlank
    private Integer age;
    @NotBlank
    private Integer gender;
    @NotBlank
    private Integer pnr_limit;
}
