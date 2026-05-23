package com.example.minipro.Service;

import com.example.minipro.Model.Complaint;
import com.example.minipro.Model.Notification;
import com.example.minipro.Repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    // ── Called when complaint is first submitted ──
    public void notifyComplaintReceived(Complaint complaint) {
        Notification n = new Notification();
        n.setType("DEPT_ASSIGNED");
        n.setTargetRole("USER");
        n.setTargetUserId(complaint.getUserId());
        n.setComplaintId(complaint.getId());
        n.setMessage("✅ Your complaint \"" + complaint.getTitle() + "\" has been received and assigned to the " +
                complaint.getDepartment() + " department with " + complaint.getPriority() + " priority.");
        notificationRepository.save(n);
    }

    // ── Called when admin or department updates status ──
    public void notifyStatusUpdate(Complaint complaint, String newStatus) {
        Notification n = new Notification();
        n.setType("STATUS_UPDATE");
        n.setTargetRole("USER");
        n.setTargetUserId(complaint.getUserId());
        n.setComplaintId(complaint.getId());

        String statusLabel;
        String emoji;
        switch (newStatus) {
            case "IN_PROGRESS" -> { statusLabel = "In Progress"; emoji = "🔄"; }
            case "RESOLVED"    -> { statusLabel = "Resolved";    emoji = "✅"; }
            default            -> { statusLabel = "Pending";     emoji = "⏳"; }
        }

        n.setMessage(emoji + " Your complaint \"" + complaint.getTitle() +
                "\" (" + complaint.getDepartment() + " dept) has been updated to: " + statusLabel + ".");
        notificationRepository.save(n);
    }

    // ── Called by EscalationScheduler — notifies BOTH admin AND the user ──
    public void notifyEscalation(Complaint complaint, long hoursElapsed) {

        // 1. Notify ADMIN
        Notification adminNotif = new Notification();
        adminNotif.setType("ESCALATION");
        adminNotif.setTargetRole("ADMIN");
        adminNotif.setComplaintId(complaint.getId());
        adminNotif.setMessage("⚠️ ESCALATION: Complaint #" + complaint.getId() +
                " — \"" + complaint.getTitle() + "\" assigned to " + complaint.getDepartment() +
                " has not been resolved in " + hoursElapsed + " hour(s). Status: " + complaint.getStatus() + ".");
        notificationRepository.save(adminNotif);

        // 2. Notify the USER who submitted the complaint
        Notification userNotif = new Notification();
        userNotif.setType("ESCALATION");
        userNotif.setTargetRole("USER");
        userNotif.setTargetUserId(complaint.getUserId());
        userNotif.setComplaintId(complaint.getId());
        userNotif.setMessage("⚠️ Your complaint \"" + complaint.getTitle() + "\" has been escalated to admin " +
                "after " + hoursElapsed + " hour(s) without resolution by the " +
                complaint.getDepartment() + " department.");
        notificationRepository.save(userNotif);
    }

    // ── Admin sends custom message to a department ──
    public void sendAdminToDept(String targetDepartment, String message, String type) {
        Notification n = new Notification();
        n.setType(type);
        n.setTargetRole("DEPARTMENT");
        n.setTargetDepartment(targetDepartment);
        n.setMessage(message);
        notificationRepository.save(n);
    }
}