package com.studentcard.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * JPA Entity mapped to the "students" table in MySQL.
 * Hibernate will auto-create/update the table based on this class.
 */
@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String name;

    @Size(max = 120)
    @Column(length = 120)
    private String course;

    @Size(max = 200)
    @Column(length = 200)
    private String skills;

    @Size(max = 150)
    @Column(length = 150)
    private String college;

    @Size(max = 100)
    @Column(length = 100)
    private String contact;

    /**
     * Stores the profile image as a Base64 data-URI string.
     * Using @Lob + LONGTEXT so large images are supported.
     */
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imagePath;

    // ── Constructors ────────────────────────────────

    public Student() {}

    public Student(String name, String course, String skills,
                   String college, String contact, String imagePath) {
        this.name = name;
        this.course = course;
        this.skills = skills;
        this.college = college;
        this.contact = contact;
        this.imagePath = imagePath;
    }

    // ── Getters & Setters ───────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public String getCollege() { return college; }
    public void setCollege(String college) { this.college = college; }

    public String getContact() { return contact; }
    public void setContact(String contact) { this.contact = contact; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }
}
