# Max Tech Computer Institute – Admission, Fee & Learning Management System
**Location:** Khan Plaza Nishat Chowk, Mingora Swat, Khyber Pakhtunkhwa, Pakistan  
**Helplines:** `0946-710566`, `0346-9470741`, `0346-9994799`

---

## 🌟 System Overview
A modern, mobile-first full-stack Learning Management, Admission & Fee System specifically designed for **Max Tech Computer Institute** in Mingora Swat.

The application features:
1. **Admin Management Dashboard**:
   - **Digital Student Admission**: Mirror of the institute's physical admission form.
   - **Official Printable Slips**: Generates official paper admission slips (A4 format) and fee receipts with institute letterhead, seal, and principal signatures.
   - **Credentials & WhatsApp Automation**: Auto-generates student accounts and WhatsApp/SMS templates with one-click dispatch links.
   - **33 Pre-Loaded Courses**: Full seed catalog with durations, fee structures (monthly / lump sum / custom), and lesson builders.
   - **Access-Lock Engine**: Strict fee-based access controls with 3 free demo classes, monthly unlock blocks, overdue grace period rules, and manual override capabilities.
   - **Class Timetable & Conflict Prevention**: 9:00 AM to 6:00 PM timetable grid with 30-minute session slots, lunch/prayer breaks, and room/teacher conflict prevention.
   - **Daily Attendance**: Present, Absent, Late, and Leave marking with auto-calculated student attendance percentages.
   - **Financial Reports & Exports**: Today's collection, monthly revenue, defaulters list, course breakdown, and CSV/Excel exports.
2. **Student Learning Portal**:
   - **Enrolled Courses**: Course progress, video player with low-bandwidth streaming options (360p/480p/720p), speed control (0.75x–2x), resume playback, downloadable PDF slides, code repositories, and discussion threads.
   - **Fee Ledger**: Complete installment status, due dates, and printable fee receipts.
   - **Personalized Timetable**: Real-time batch timings, classroom labs, and attendance tracking.
   - **End-of-Course Certification Exam**: Online examination requiring **at least 60% marks** to pass.
   - **Instant Verifiable Certificates**: Generates official Certificates of Completion with unique Certificate IDs and public online verification (`/verify/[code]`).
3. **Bilingual & Responsive Interface**:
   - One-click toggle between **English** and **Urdu (اردو)**.
   - **Dark Mode & Light Mode** support.
   - Optimized for mobile smartphones and low-bandwidth Pakistani networks.

---

## 🔑 Default Login Credentials

| Role | Email / Phone | Password | Portal URL |
| :--- | :--- | :--- | :--- |
| **Admin (Principal)** | `admin@maxtech.pk` or `03469470741` | `admin123` | [http://localhost:3000/admin](http://localhost:3000/admin) |
| **Teacher (Senior Instructor)** | `teacher@maxtech.pk` or `03469994799` | `teacher123` | [http://localhost:3000/login](http://localhost:3000/login) |
| **Student 1 (Active)** | `student@maxtech.pk` or `03451234567` | `student123` | [http://localhost:3000/portal](http://localhost:3000/portal) |
| **Student 2 (Certified)** | `ayesha@maxtech.pk` or `03487654321` | `student123` | [http://localhost:3000/portal](http://localhost:3000/portal) |

*(Note: The login page at `/login` also features one-click demo account auto-fill buttons).*

---

## 📋 Course Catalog (All 33 Pre-Loaded Courses)

| # | Course Name | Duration | Fee Model | Amount (PKR) |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Ethical Hacking | 4 Months | Monthly | Rs. 8,000 / month |
| 2 | Programming Python 3 | 2 Months | Monthly | Rs. 6,000 / month |
| 3 | Machine Learning | 3 Months | Monthly | Rs. 8,000 / month |
| 4 | Deep Learning | 3 Months | Monthly | Rs. 8,000 / month |
| 5 | Generative AI | 6 Months | Monthly | Rs. 8,000 / month |
| 6 | AI Based Freelancing | 2 Months | Monthly | Rs. 8,000 / month |
| 7 | Django (Python) | 3 Months | Monthly | Rs. 6,000 / month |
| 8 | UI/UX Designing | 3 Months | Monthly | Rs. 8,000 / month |
| 9 | Web Designing | 45 Days | Lump sum | Rs. 9,000 lump sum |
| 10 | MERN Stack | 4 Months | Monthly | Rs. 8,000 / month |
| 11 | React JS | 45 Days | Monthly | Rs. 13,000 / month |
| 12 | Web Development (Node.JS) | 2 Months | Monthly | Rs. 6,000 / month |
| 13 | 3D JS using React | 45 Days | Lump sum | Rs. 12,000 lump sum |
| 14 | Next JS | 45 Days | Lump sum | Rs. 13,000 lump sum |
| 15 | Web Development (PHP) | 2 Months | Monthly | Rs. 6,000 / month |
| 16 | Advance PHP/MySQL | 2 Months | Monthly | Rs. 6,000 / month |
| 17 | MySQL Database | 1 Month | Monthly | Rs. 6,000 / month |
| 18 | Laravel | 45 Days | Lump sum | Rs. 12,000 lump sum |
| 19 | Flutter + Firebase | 5 Months | Monthly | Rs. 8,000 / month |
| 20 | Ajax | 1 Month | Monthly | Rs. 6,000 / month |
| 21 | Tailwind CSS | 45 Days | Lump sum | Rs. 12,000 lump sum |
| 22 | WordPress | 45 Days | Lump sum | Rs. 10,000 lump sum |
| 23 | Programming C++ | 2 Months | Monthly | Rs. 6,000 / month |
| 24 | Programming Java | 3 Months | Monthly | Rs. 7,000 / month |
| 25 | C# / Dot.net | 3 Months | Monthly | Rs. 8,000 / month |
| 26 | CodeIgniter Web Framework | 45 Days | Lump sum | Rs. 12,000 lump sum |
| 27 | SEO | 2 Months | Monthly | Rs. 8,000 / month |
| 28 | Google Ads | 2 Months | Monthly | Rs. 8,000 / month |
| 29 | Freelancing | 1 Month | Monthly | Rs. 6,000 / month |
| 30 | Amazon FBA | 1 Month | Monthly | Rs. 6,000 / month |
| 31 | Forex Trading | 2 Months | Monthly | Rs. 12,000 / month |
| 32 | Digital Marketing | 2 Months | Monthly | Rs. 6,000 / month |
| 33 | Project Consultancy | Based on project | Custom | Custom quote |

---

## 🔒 Access-Lock Engine Logic

1. **Free Demo Access**:
   - The first **3 classes** of every course are open and free to all students immediately upon enrollment.
2. **Monthly Fee Gating**:
   - When Month 1 fee (plus Rs. 1,000 admission fee) is paid, Month 1 content is unlocked.
   - Month 2 and onward remain locked until their corresponding fee installment is paid.
3. **Overdue & Grace Period**:
   - Due dates have a configurable **3-day grace period**. If unpaid past the grace period, subsequent content remains locked with an overdue notice.
4. **Partial Payment Threshold**:
   - Unlocks when $\ge 50\%$ (configurable in Admin Settings) of the installment is paid.
5. **Manual Admin Override**:
   - Admin can grant an instant "Unlock Override" per student/month (e.g., financial hardship) with reason logging for audit tracking.

---

## 🎓 Assessments & Certification (Requirement 13)

- Students take an end-of-course online exam.
- **Passing Criterion**: At least **60% marks** is required for certification.
- **Instant Certificate Generation**: Students who score $\ge 60\%$ receive a verifiable Certificate of Completion with a unique Certificate Number (`CERT-YYYY-XXXX`) and verification code (`MT-VERIFY-XXXXXX`).
- **Online Verification**: Anyone can verify any certificate at `http://localhost:3000/verify/<CODE>`.

---

## 🚀 Setup & Execution Guide

### 1. Requirements
- Node.js v18+ (Node v24 supported)
- npm or pnpm

### 2. Installation
```bash
npm install
```

### 3. Database Migration & Seeding
```bash
# Push schema to SQLite database (dev.db)
npm run db:push

# Populate 33 courses, demo admin, students, and timetable
npm run db:seed
```

### 4. Running the Application
```bash
# Production server:
npm run build
npm run start

# Or development server:
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.
