package com.railway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Entity
@Data
@Table
@NoArgsConstructor
@AllArgsConstructor
public class Train implements Serializable {
    @Id
    private String id;
    private String train_name;
    private byte week_mask;

}