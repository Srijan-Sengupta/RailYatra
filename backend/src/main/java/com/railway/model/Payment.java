package com.railway.model;

import com.railway.utils.PAYMENT_STATUS;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Data
@Table
@AllArgsConstructor
@NoArgsConstructor
public class Payment implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private double amount;

    private String details;
    private String method;
    @Enumerated(EnumType.STRING)
    @Column(name = "status_code")
    private PAYMENT_STATUS status;

    @CreationTimestamp
    @Temporal(value = TemporalType.TIMESTAMP)
    private LocalDateTime createTime;
}
