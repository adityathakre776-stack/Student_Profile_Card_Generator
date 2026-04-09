package com.studentcard.repository;

import com.studentcard.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Student entity.
 * Provides built-in CRUD operations — no implementation needed.
 */
@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    // JpaRepository gives us: save, findById, findAll, deleteById, etc.
}
