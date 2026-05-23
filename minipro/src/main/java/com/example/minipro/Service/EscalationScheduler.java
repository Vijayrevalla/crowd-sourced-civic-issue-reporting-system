package com.example.minipro.Service;

import com.example.minipro.Model.Complaint;
import com.example.minipro.Repository.ComplaintRepository;
import com.example.minipro.Repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class EscalationScheduler {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationService notificationService;

    // Runs every 15 minutes
    @Scheduled(fixedRate = 15 * 60 * 1000)
    public void checkOverdueComplaints() {

        // Only check complaints that are still open and haven't been escalated yet
        List<Complaint> openComplaints =
                complaintRepository.findByStatusNotAndEscalationSentFalse("RESOLVED");

        LocalDateTime now = LocalDateTime.now();

        for (Complaint complaint : openComplaints) {
            if (complaint.getCreatedAt() == null) continue;

            long hoursElapsed = ChronoUnit.HOURS.between(complaint.getCreatedAt(), now);

            // Electricity: 1 hour threshold — all others: 48 hours
            boolean isElectricity = "Electricity".equalsIgnoreCase(complaint.getDepartment());
            long threshold = isElectricity ? 1 : 48;

            if (hoursElapsed >= threshold) {
                // Avoid duplicate escalation notifications
                boolean alreadySent = notificationRepository
                        .existsByComplaintIdAndType(complaint.getId(), "ESCALATION");

                if (!alreadySent) {
                    notificationService.notifyEscalation(complaint, hoursElapsed);

                    // Mark so scheduler won't check this complaint again
                    complaint.setEscalationSent(true);
                    complaintRepository.save(complaint);
                }
            }
        }
    }
}