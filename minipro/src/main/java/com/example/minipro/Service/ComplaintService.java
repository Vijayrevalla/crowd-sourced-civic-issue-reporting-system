package com.example.minipro.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.minipro.Model.Complaint;
import com.example.minipro.Repository.ComplaintRepository;

@Service
public class ComplaintService {

    private final ComplaintRepository repo;

    public ComplaintService(ComplaintRepository repo) {
        this.repo = repo;
    }

    public Complaint addComplaint(Complaint c) {
        c.setStatus("PENDING");
        return repo.save(c);
    }

    public List<Complaint> getByDepartment(String dept) {
        return repo.findByDepartment(dept);
    }

    public List<Complaint> getByUser(Long userId) {
        return repo.findByUserId(userId);
    }

    public Complaint updateStatus(Long id, String status) {
        Complaint c = repo.findById(id).orElse(null);
        if (c != null) {
            c.setStatus(status);
            return repo.save(c);
        }
        return null;
    }
}
