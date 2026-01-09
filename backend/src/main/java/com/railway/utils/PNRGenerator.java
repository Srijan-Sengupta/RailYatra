package com.railway.utils;

import org.hibernate.engine.spi.SharedSessionContractImplementor;
import org.hibernate.id.IdentifierGenerator;
import java.io.Serializable;
import java.security.SecureRandom;

public class PNRGenerator implements IdentifierGenerator {

    private static final SecureRandom random = new SecureRandom();

    @Override
    public Serializable generate(SharedSessionContractImplementor session, Object object) {
        // Generate a 10-digit number (1,000,000,000 to 9,999,999,999)
        return 1_000_000_000L + random.nextInt(900_000_000);
    }
}
