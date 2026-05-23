package com.example.minipro.Controller;

import com.example.minipro.Model.Notification;
import com.example.minipro.Repository.NotificationRepository;
import com.example.minipro.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationService notificationService;

    // ═══════════════════════════════
    //  ADMIN
    // ═══════════════════════════════

    @GetMapping("/admin")
    public List<Notification> getAdminNotifications() {
        return notificationRepository.findByTargetRoleOrderByCreatedAtDesc("ADMIN");
    }

    @GetMapping("/admin/unread-count")
    public Map<String, Long> getAdminUnreadCount() {
        long count = notificationRepository.countByTargetRoleAndIsRead("ADMIN", false);
        return Map.of("count", count);
    }

    @PutMapping("/admin/read-all")
    public ResponseEntity<?> markAllAdminRead() {
        List<Notification> list = notificationRepository.findByTargetRoleOrderByCreatedAtDesc("ADMIN");
        list.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(list);
        return ResponseEntity.ok("Done");
    }

    // ═══════════════════════════════
    //  DEPARTMENT
    // ═══════════════════════════════

    @GetMapping("/department/{dept}")
    public List<Notification> getDeptNotifications(@PathVariable String dept) {
        return notificationRepository
                .findByTargetRoleAndTargetDepartmentOrderByCreatedAtDesc("DEPARTMENT", dept);
    }

    @GetMapping("/department/{dept}/unread-count")
    public Map<String, Long> getDeptUnreadCount(@PathVariable String dept) {
        long count = notificationRepository
                .countByTargetRoleAndTargetDepartmentAndIsRead("DEPARTMENT", dept, false);
        return Map.of("count", count);
    }

    @PutMapping("/department/{dept}/read-all")
    public ResponseEntity<?> markAllDeptRead(@PathVariable String dept) {
        List<Notification> list = notificationRepository
                .findByTargetRoleAndTargetDepartmentOrderByCreatedAtDesc("DEPARTMENT", dept);
        list.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(list);
        return ResponseEntity.ok("Done");
    }

    // ═══════════════════════════════
    //  USER
    // ═══════════════════════════════

    @GetMapping("/user/{userId}")
    public List<Notification> getUserNotifications(@PathVariable Long userId) {
        return notificationRepository
                .findByTargetRoleAndTargetUserIdOrderByCreatedAtDesc("USER", userId);
    }

    @GetMapping("/user/{userId}/unread-count")
    public Map<String, Long> getUserUnreadCount(@PathVariable Long userId) {
        long count = notificationRepository
                .countByTargetRoleAndTargetUserIdAndIsRead("USER", userId, false);
        return Map.of("count", count);
    }

    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity<?> markAllUserRead(@PathVariable Long userId) {
        List<Notification> list = notificationRepository
                .findByTargetRoleAndTargetUserIdOrderByCreatedAtDesc("USER", userId);
        list.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(list);
        return ResponseEntity.ok("Done");
    }

    // ═══════════════════════════════
    //  SHARED — mark single as read
    // ═══════════════════════════════

    @PutMapping("/read/{id}")
    public ResponseEntity<?> markRead(@PathVariable Long id) {
        return notificationRepository.findById(id).map(n -> {
            n.setRead(true);
            notificationRepository.save(n);
            return ResponseEntity.ok("Marked as read");
        }).orElse(ResponseEntity.notFound().build());
    }

    // ═══════════════════════════════
    //  ADMIN → DEPARTMENT message
    // ═══════════════════════════════

    @PostMapping("/send")
    public ResponseEntity<?> sendNotification(@RequestBody Map<String, String> body) {
        String targetDepartment = body.get("targetDepartment");
        String message = body.get("message");
        String type = body.getOrDefault("type", "ADMIN_MESSAGE");

        if (targetDepartment == null || message == null || message.isBlank()) {
            return ResponseEntity.badRequest().body("targetDepartment and message are required");
        }

        notificationService.sendAdminToDept(targetDepartment, message, type);
        return ResponseEntity.ok("Notification sent");
    }
}