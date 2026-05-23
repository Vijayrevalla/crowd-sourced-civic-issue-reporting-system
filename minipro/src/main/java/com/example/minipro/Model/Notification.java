package com.example.minipro.Model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ESCALATION | ADMIN_MESSAGE | STATUS_UPDATE | DEPT_ASSIGNED
    private String type;

    @Column(length = 1000)
    private String message;

    // ADMIN | DEPARTMENT | USER
    private String targetRole;

    // For DEPARTMENT notifications — e.g. "Water", "Electricity"
    private String targetDepartment;

    // For USER notifications — the userId who submitted the complaint
    private Long targetUserId;

    // The complaint this notification is about (nullable for generic admin messages)
    private Long complaintId;

    private boolean isRead = false;

    private LocalDateTime createdAt = LocalDateTime.now();

    // ── Getters & Setters ──

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }

    public String getTargetDepartment() { return targetDepartment; }
    public void setTargetDepartment(String targetDepartment) { this.targetDepartment = targetDepartment; }

    public Long getTargetUserId() { return targetUserId; }
    public void setTargetUserId(Long targetUserId) { this.targetUserId = targetUserId; }

    public Long getComplaintId() { return complaintId; }
    public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }

    public boolean isRead() { return isRead; }
    public void setRead(boolean read) { isRead = read; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}