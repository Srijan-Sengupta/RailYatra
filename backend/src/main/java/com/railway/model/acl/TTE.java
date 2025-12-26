package com.railway.model.acl;

import com.railway.model.User;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;

public class TTE { // TODO: Not required immediately
    @Id
    @OneToOne
    @JoinColumn(name="user_id")
    private User user_id;
}
