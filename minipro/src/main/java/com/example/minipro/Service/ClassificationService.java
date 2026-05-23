package com.example.minipro.Service;

import org.springframework.stereotype.Service;

@Service
public class ClassificationService {

    public String assignPriority(String description) {

        String desc = description.toLowerCase();

        if (desc.contains("fire") ||
            desc.contains("accident") ||
            desc.contains("danger") ||
            desc.contains("electrocution") ||
            desc.contains("collapse")) {

            return "HIGH";
        }

        if (desc.contains("water leakage") ||
            desc.contains("power cut") ||
            desc.contains("road damage") ||
            desc.contains("sewage")) {

            return "MEDIUM";
        }

        if (desc.contains("garbage") ||
            desc.contains("streetlight") ||
            desc.contains("cleaning")) {

            return "LOW";
        }

        return "MEDIUM";
    }

    public String assignDepartment(String description) {

        String desc = description.toLowerCase();

        if (desc.contains("water"))
            return "Water";

        if (desc.contains("electric") || desc.contains("power"))
            return "Electricity";

        if (desc.contains("garbage") || desc.contains("clean"))
            return "Sanitation";

        if (desc.contains("road"))
            return "Road";

        return "General";
    }
}