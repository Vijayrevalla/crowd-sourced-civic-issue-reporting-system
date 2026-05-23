package com.example.minipro;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MiniproApplication {

    public static void main(String[] args) {
        SpringApplication.run(MiniproApplication.class, args);
    }
}