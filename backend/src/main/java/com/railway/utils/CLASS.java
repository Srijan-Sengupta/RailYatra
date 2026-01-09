package com.railway.utils;

import lombok.Getter;

public enum CLASS {
    SLEEPER("S", 72, 8, 2.0f, 80, new String[]{"LOWER", "MIDDLE", "UPPER", "LOWER", "MIDDLE", "UPPER", "SIDE LOWER", "SIDE UPPER"}),
    TIER_3_AC("B", 72, 8, 5.0f, 80, new String[]{"LOWER", "MIDDLE", "UPPER", "LOWER", "MIDDLE", "UPPER", "SIDE LOWER", "SIDE UPPER"}),
    TIER_2_AC("A", 54,6, 10.0f, 80, new String[]{"LOWER", "UPPER", "LOWER", "UPPER", "SIDE LOWER", "SIDE UPPER"}),
    TIER_1_AC("H", 24, 4, 20.0f, 80, new String[]{"LOWER", "UPPER", "LOWER", "UPPER"}),

    SECOND_SITTING("D", 120, 6, 3.0f, 80, new String[]{"WINDOW", "MIDDLE", "AISLE", "AISLE", "MIDDLE", "WINDOW"}),
    CHAIR_CAR("CC", 120, 6, 10.0f, 80, new String[]{"WINDOW", "MIDDLE", "AISLE", "AISLE", "MIDDLE", "WINDOW"}),
    EXECUTIVE_CHAIR_CAR("EC", 120, 6, 20.0f, 80, new String[]{"WINDOW", "ASIDE", "ASIDE", "WINDOW"});

    @Getter
    private final String prefix;
    @Getter
    private final int seats;
    @Getter
    private final int coup_size;
    @Getter
    private final float fare_per_km;
    @Getter
    private final int wl_limit;
    @Getter
    private final String[] berth_list;


    CLASS(String prefix, int seats, int coup_size, float fare_per_km, int wl_limit, String[] berth_list) {
        this.prefix = prefix;
        this.seats = seats;
        this.coup_size = coup_size;
        this.fare_per_km = fare_per_km;
        this.wl_limit = wl_limit;
        this.berth_list = berth_list;
    }

    public String find_berth(int seat_number){
        return  berth_list[(seat_number-1)%coup_size];
    }
    public String find_coach(int count) {
        return prefix + (count / seats) + 1;
    }
}
