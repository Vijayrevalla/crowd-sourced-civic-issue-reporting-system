package com.example.minipro.Controller;

import java.util.*;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.example.minipro.Model.Complaint;
import com.example.minipro.Repository.ComplaintRepository;
import com.example.minipro.Service.ClassificationService;
import com.example.minipro.Service.NotificationService;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "http://localhost:5173")
public class ComplaintController {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private ClassificationService classificationService;

    @Autowired
    private NotificationService notificationService;

    private final String UPLOAD_DIR = "uploads/";

    // ── SUBMIT ──
    @PostMapping("/submit")
    public ResponseEntity<?> submitComplaint(
            @RequestParam String title,
            @RequestParam String description,
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam Long userId,
            @RequestParam(required = false) MultipartFile image
    ) {
        try {
            File dir = new File(UPLOAD_DIR);
            if (!dir.exists()) dir.mkdirs();

            String imagePath = null;
            if (image != null && !image.isEmpty()) {
                String fileName = UUID.randomUUID() + "_" + image.getOriginalFilename();
                Path path = Paths.get(UPLOAD_DIR + fileName);
                Files.write(path, image.getBytes());
                imagePath = fileName;
            }

            Complaint complaint = new Complaint();
            complaint.setTitle(title);
            complaint.setDescription(description);
            complaint.setDepartment(classificationService.assignDepartment(description));
            complaint.setPriority(classificationService.assignPriority(description));
            complaint.setStatus("PENDING");
            complaint.setLatitude(latitude);
            complaint.setLongitude(longitude);
            complaint.setUserId(userId);
            complaint.setImagePath(imagePath);

            Complaint saved = complaintRepository.save(complaint);

            // Notify user — complaint received & assigned
            notificationService.notifyComplaintReceived(saved);

            return ResponseEntity.ok("Complaint saved successfully");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error saving complaint");
        }
    }

    // ── USER — get own complaints ──
    @GetMapping("/user/{userId}")
    public List<Complaint> getComplaintsByUser(@PathVariable Long userId) {
        return complaintRepository.findByUserId(userId);
    }

    // ── ADMIN — get all ──
    @GetMapping("/admin/all")
    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    // ── ADMIN — search with filters ──
    @GetMapping("/admin/search")
    public List<Complaint> searchAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String status
    ) {
        return complaintRepository.searchAll(
                emptyToNull(keyword),
                emptyToNull(priority),
                emptyToNull(department),
                emptyToNull(status)
        );
    }

    // ── ADMIN — update status ──
    @PutMapping("/admin/update-status/{id}")
    public Complaint adminUpdateStatus(@PathVariable Long id, @RequestParam String status) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaint.setStatus(status);
        Complaint saved = complaintRepository.save(complaint);

        // Notify the user who submitted this complaint
        notificationService.notifyStatusUpdate(saved, status);

        return saved;
    }

    // ── DEPARTMENT — get by dept ──
    @GetMapping("/department/{department}")
    public List<Complaint> getComplaintsByDepartment(@PathVariable String department) {
        return complaintRepository.findByDepartment(department);
    }

    // ── DEPARTMENT — search with filters ──
    @GetMapping("/department/{department}/search")
    public List<Complaint> searchByDepartment(
            @PathVariable String department,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String status
    ) {
        return complaintRepository.searchByDepartment(
                department,
                emptyToNull(keyword),
                emptyToNull(priority),
                emptyToNull(status)
        );
    }

    // ── DEPARTMENT — update status ──
    @PutMapping("/department/update-status/{id}")
    public Complaint deptUpdateStatus(@PathVariable Long id, @RequestParam String status) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaint.setStatus(status);
        Complaint saved = complaintRepository.save(complaint);

        // Notify the user who submitted this complaint
        notificationService.notifyStatusUpdate(saved, status);

        return saved;
    }

    // ── Helper ──
    private String emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }
}