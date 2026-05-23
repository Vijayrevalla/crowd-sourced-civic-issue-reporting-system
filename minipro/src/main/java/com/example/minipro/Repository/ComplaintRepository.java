package com.example.minipro.Repository;

import com.example.minipro.Model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByDepartment(String department);

    List<Complaint> findByUserId(Long userId);

    // For escalation scheduler — open complaints not yet escalated
    List<Complaint> findByStatusNotAndEscalationSentFalse(String status);

    // Admin search — keyword in title/description + optional filters
    @Query("SELECT c FROM Complaint c WHERE " +
           "(:keyword IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%',:keyword,'%')) OR LOWER(c.description) LIKE LOWER(CONCAT('%',:keyword,'%'))) AND " +
           "(:priority IS NULL OR c.priority = :priority) AND " +
           "(:department IS NULL OR c.department = :department) AND " +
           "(:status IS NULL OR c.status = :status)")
    List<Complaint> searchAll(
            @Param("keyword") String keyword,
            @Param("priority") String priority,
            @Param("department") String department,
            @Param("status") String status
    );

    // Department search — same but scoped to one department
    @Query("SELECT c FROM Complaint c WHERE " +
           "c.department = :department AND " +
           "(:keyword IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%',:keyword,'%')) OR LOWER(c.description) LIKE LOWER(CONCAT('%',:keyword,'%'))) AND " +
           "(:priority IS NULL OR c.priority = :priority) AND " +
           "(:status IS NULL OR c.status = :status)")
    List<Complaint> searchByDepartment(
            @Param("department") String department,
            @Param("keyword") String keyword,
            @Param("priority") String priority,
            @Param("status") String status
    );
}