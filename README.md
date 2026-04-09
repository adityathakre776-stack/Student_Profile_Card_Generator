# 🎓 Student Profile Card Generator

> A premium full-stack application to create, preview, download, and manage stunning student profile cards — featuring a glassmorphism UI, real-time live preview, and a Spring Boot + Hibernate backend.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Live Preview** | Card updates instantly as you type |
| **Photo Upload** | Circular avatar with glowing border |
| **5 Card Themes** | Neon, Ocean, Sunset, Emerald, Rose |
| **Download PNG** | Export card as high-res PNG via html2canvas |
| **Dark / Light Mode** | One-click toggle, persisted in localStorage |
| **QR Code** | Auto-generated QR on each card |
| **CRUD Backend** | Save, edit, delete profiles via REST API |
| **Saved Profiles Grid** | Browse all saved cards with hover animations |
| **Responsive** | Mobile, tablet, and desktop layouts |

---

## 📂 Project Structure

```
Card/
├── frontend/
│   ├── index.html              ← Main HTML page
│   ├── css/
│   │   └── style.css           ← Complete design system
│   └── js/
│       └── app.js              ← All frontend logic
│
├── backend/
│   ├── pom.xml                 ← Maven dependencies
│   └── src/main/
│       ├── java/com/studentcard/
│       │   ├── StudentCardApplication.java   ← Spring Boot entry point
│       │   ├── model/
│       │   │   └── Student.java              ← JPA Entity
│       │   ├── repository/
│       │   │   └── StudentRepository.java    ← Data access layer
│       │   ├── controller/
│       │   │   └── StudentController.java    ← REST API endpoints
│       │   └── config/
│       │       └── WebConfig.java            ← CORS configuration
│       └── resources/
│           └── application.properties        ← DB & server config
│
├── database/
│   └── setup.sql               ← MySQL schema creation script
│
└── README.md                   ← You are here
```

---

## 🚀 How to Run

### Prerequisites

| Tool | Version |
|---|---|
| **Java JDK** | 17 or higher |
| **Maven** | 3.8+ (or use the Maven wrapper) |
| **MySQL** | 8.0+ |
| **Browser** | Chrome / Edge / Firefox (modern) |

---

### Step 1 — Set Up the Database

1. Open **MySQL Workbench** or a terminal (`mysql -u root -p`).
2. Run the SQL script:

```sql
SOURCE C:/Users/ROg/Desktop/Card/database/setup.sql;
```

Or simply paste and execute the contents of `database/setup.sql`.

3. Verify the database was created:

```sql
SHOW DATABASES;         -- should list student_card_db
USE student_card_db;
SHOW TABLES;            -- should list students
```

---

### Step 2 — Configure Database Credentials

Open `backend/src/main/resources/application.properties` and update if needed:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/student_card_db
spring.datasource.username=root
spring.datasource.password=root    ← change this to YOUR MySQL password
```

---

### Step 3 — Run the Backend

Open a terminal in the `backend/` folder and run:

```bash
cd C:\Users\ROg\Desktop\Card\backend
mvn spring-boot:run
```

> On first run, Maven will download dependencies (~2-3 min).  
> The server starts at **http://localhost:8080**.

You should see:
```
Started StudentCardApplication in X.XX seconds
```

---

### Step 4 — Open the Frontend

Simply open the HTML file in your browser:

```
C:\Users\ROg\Desktop\Card\frontend\index.html
```

Or use a local server:

```bash
cd C:\Users\ROg\Desktop\Card\frontend
npx -y serve .
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/students` | List all students |
| `GET` | `/api/students/{id}` | Get one student |
| `POST` | `/api/students` | Create a new student |
| `PUT` | `/api/students/{id}` | Update an existing student |
| `DELETE` | `/api/students/{id}` | Delete a student |

### Example — Create a student via cURL:

```bash
curl -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Rahul Sharma","course":"B.Tech CSE","college":"IIT Bombay","skills":"Java, React, Python","contact":"rahul@example.com"}'
```

---

## 🎨 UI Highlights

- **Glassmorphism** — frosted glass panels with blur + transparency
- **Animated background orbs** — floating gradient circles
- **Floating labels** — labels animate up on focus
- **Input glow** — gradient underline on focus
- **Card hover** — scale + perspective rotation  
- **Skill chips** — pop-in animation as you type
- **Live QR code** — generated from contact info
- **Toast notifications** — slide-in success/error messages
- **Ripple buttons** — material-style click feedback

---

## 🛠 Technologies

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Java 17, Spring Boot 3.2, Spring Data JPA |
| **ORM** | Hibernate |
| **Database** | MySQL 8.0 |
| **Libraries** | html2canvas (PNG export), QRCode.js (QR generation) |
| **Fonts** | Inter (Google Fonts) |
| **Icons** | Font Awesome 6.5 |

---

## 📝 License

This project is for educational purposes. Feel free to modify and use it.
