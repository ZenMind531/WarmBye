package com.timefarewell;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@MapperScan("com.timefarewell.mapper")
public class TimeFarewellApplication {

    public static void main(String[] args) {
        SpringApplication.run(TimeFarewellApplication.class, args);
    }
}
