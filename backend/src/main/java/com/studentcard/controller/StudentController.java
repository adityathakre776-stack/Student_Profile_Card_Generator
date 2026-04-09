package com.studentcard.controller;

import com.studentcard.model.Student;
import com.studentcard.repository.StudentRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/**
 * REST controller exposing CRUD endpoints for Student profiles.
 *
 * Base path: /api/students
 *
 * GET /api/students → list all
 * GET /api/students/{id} → get one
 * POST /api/students → create
 * PUT /api/students/{id} → update
 * DELETE /api/students/{id} → delete
 */
@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*") // allow frontend on a different port
public class StudentController {

    private final StudentRepository repo;

    public StudentController(StudentRepository repo) {
        this.repo = repo;
    }

    // ── GET ALL ────────────────────────────────────
    @GetMapping
    public List<Student> getAll() {
        return repo.findAll();
    }

    // ── GET ONE ────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Student> getById(@PathVariable Long id) {
        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ── CREATE ─────────────────────────────────────
    @PostMapping
    public ResponseEntity<Student> create(@Valid @RequestBody Student student) {
        Student saved = repo.save(student);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ── UPDATE ─────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<Student> update(@PathVariable Long id,
            @Valid @RequestBody Student updated) {
        Optional<Student> existing = repo.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Student s = existing.get();
        s.setName(updated.getName());
        s.setCourse(updated.getCourse());
        s.setSkills(updated.getSkills());
        s.setCollege(updated.getCollege());
        s.setContact(updated.getContact());
        // keep the original image if none provided in update
        if (updated.getImagePath() != null && !updated.getImagePath().isEmpty()) {
            s.setImagePath(updated.getImagePath());
        }
        repo.save(s);
        return ResponseEntity.ok(s);
    }

    // ── DELETE ─────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
