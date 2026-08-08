package com.timefarewell;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.timefarewell.mapper")
public class TimeFarewellApplication {

    public static void main(String[] args) {
        SpringApplication.run(TimeFarewellApplication.class, args);
    }
}
