package com.example.minipro.Repository;

import com.example.minipro.Model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // All notifications for ADMIN
    List<Notification> findByTargetRoleOrderByCreatedAtDesc(String targetRole);

    // Notifications for a specific DEPARTMENT
    List<Notification> findByTargetRoleAndTargetDepartmentOrderByCreatedAtDesc(String targetRole, String targetDepartment);

    // Notifications for a specific USER
    List<Notification> findByTargetRoleAndTargetUserIdOrderByCreatedAtDesc(String targetRole, Long targetUserId);

    // Check if escalation already sent for a complaint
    boolean existsByComplaintIdAndType(Long complaintId, String type);

    // Unread count for ADMIN
    long countByTargetRoleAndIsRead(String targetRole, boolean isRead);

    // Unread count for a specific DEPARTMENT
    long countByTargetRoleAndTargetDepartmentAndIsRead(String targetRole, String targetDepartment, boolean isRead);

    // Unread count for a specific USER
    long countByTargetRoleAndTargetUserIdAndIsRead(String targetRole, Long targetUserId, boolean isRead);
}