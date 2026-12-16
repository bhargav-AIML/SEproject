# SEproject
Software engineering project - smart attendance management system
# Smart Attendance Management System

**Course:** II Year B. Tech – I Semester (CSE & CSE(AI)) — Software Engineering Activity Based Learning Project  
**Institution:** Vasireddy Venkatadri International Technological University (VVITU), Nambur, Guntur – 522 508  
**Academic Year:** 2026–27  
**Supervisor:** Mr. T. Kameshwarao, M.Tech (Ph.D.), Professor  

## Team Members
| Regd. No | Name |
| :--- | :--- |
| `2025DAMBT10025` | A Sidhardha Kumar |
| `2025DAMBT10030` | A Rahul |
| `2025DAMBT10034` | A Venkata Vivekananda |
| `2025DAMBT10037` | A Naveen Kumar |
| `2025DAMBT10044` | A Barghav Rama Teja |

---

## Project Overview
The **Smart Attendance Management System** is a centralized, role-based web prototype designed to replace manual paper registers and disconnected spreadsheets with period-wise digital attendance tracking. Authenticated faculty mark attendance per scheduled period, students view their real-time subject-wise percentages and submit leave or on-duty requests, and administrators manage subjects, timetables, and minimum attendance thresholds (default **75%**).

## Repository Structure
```text
Smart-Attendance-Management-System/
├── Documentation/
│   └── Smart_Attendance_Management_System_final.pdf
├── Source code/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── Presentations/
│   └── Smart_Attendance_Management_System_Presentation.pptx
└── README.md
```

## Key Features Implemented in Prototype
- **Role-Based Access Views:** Switch seamlessly between **Faculty**, **Student**, and **Administrator** portals.
- **Period-Wise Attendance Marking:** Open allotted timetable periods, use **Mark All Present**, set individual statuses (`Present`, `Absent`, `Late`, `On-Duty`), prevent duplicate session submissions for the same date/subject/period, and edit within the active correction window.
- **Automatic Percentage & Shortage Alerts:** Recalculates subject-wise and overall attendance percentages from stored session records and flags **Near-Limit** (`75%–79%`) and **Shortage** (`< 75%`) alerts.
- **Leave & On-Duty Approval Workflow:** Students submit leave/on-duty requests with reason and proof reference; faculty approve or reject requests, automatically updating affected attendance records.
- **Reports, Defaulter List & Search:** Filter attendance records by subject, student, or status, view defaulter lists below the configured threshold, and export CSV reports.

## How to Run
1. Open the `Source code/` folder.
2. Double-click `index.html` to launch the application in any modern web browser (Chrome, Edge, Firefox).
3. No external server or database setup is required for the interactive frontend prototype—all session data persists in browser `localStorage` with a one-click **Reset Demo Data** option.

