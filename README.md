# 🌿 AyurCare - Digital Panchakarma Management System

> A complete full-stack digital solution for managing Panchakarma therapy centers — built with React Native (Expo) and Django REST Framework.

---

## 📌 Project Overview

AyurCare digitizes the entire workflow of a Panchakarma center — from patient registration and appointment booking to treatment plan management, session tracking, and progress monitoring.

**The Problem:** Panchakarma centers in India still rely on manual registers and paper records leading to errors, miscommunication, and no progress tracking.

**The Solution:** AyurCare provides a complete digital platform for patients, practitioners, and admins with automated email notifications and real-time treatment progress tracking.

---

## 🎯 Key Features

### 🧘 Patient
- Register and login securely
- Browse available Panchakarma therapies with pricing
- Book appointments with preferred date and time
- View real-time appointment status
- Track treatment plan progress with session timeline
- View pain level improvements after each session
- Submit feedback and star ratings
- View doctor's clinical opinions

### 👨‍⚕️ Practitioner
- View all assigned appointments
- Manage treatment plans assigned by admin
- Schedule therapy sessions within treatment plan dates
- Complete sessions with clinical notes — oils used, observations, pain levels
- Write patient opinions and clinical notes

### 🏥 Admin
- Review and confirm or reject patient appointments
- Assign practitioners to confirmed appointments
- Create treatment plans linked to confirmed appointments only
- Monitor all patients and practitioners
- View real-time dashboard statistics

### 📧 Automated Email Notifications
- Welcome email on registration
- Appointment booking confirmation
- Appointment confirmed with practitioner details
- Appointment rejected with reason
- Treatment plan created notification
- Session scheduled reminder
- Session completed with improvement summary

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React Native | 0.81.5 | Cross-platform mobile and web |
| Expo | 54.0.32 | Development platform |
| Expo Router | 6.0.22 | File-based navigation |
| TypeScript | 5.9.2 | Type-safe development |
| Axios | 1.13.6 | HTTP client for API calls |
| AsyncStorage | 2.2.0 | Local JWT token storage |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Python | 3.12.1 | Programming language |
| Django | 4.2.30 | Web framework |
| Django REST Framework | 3.x | REST API development |
| SimpleJWT | latest | JWT authentication |
| django-cors-headers | latest | Cross-origin requests |
| SQLite | built-in | Development database |
| Gmail SMTP | - | Email notifications |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Native (Expo)                   │
│              Patient │ Practitioner │ Admin              │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP Requests (JSON)
                          │ JWT Token in Headers
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Django REST Framework                       │
│         Authentication │ APIs │ Email Service            │
└─────────────────────────┬───────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    SQLite Database                       │
│  Users │ Appointments │ Treatment Plans │ Sessions       │
└─────────────────────────────────────────────────────────┘
```

---

## 🔄 Complete Workflow

```
1. Patient registers → Welcome email sent
        ↓
2. Patient books appointment (selects therapy + date)
        ↓
3. Admin reviews → assigns practitioner → confirms
        ↓
4. Patient receives confirmation email
        ↓
5. Admin creates treatment plan (linked to confirmed appointment)
        ↓
6. Patient receives treatment plan email
        ↓
7. Practitioner schedules sessions (within plan dates)
        ↓
8. Patient receives session scheduled email
        ↓
9. Patient physically visits center on session date
        ↓
10. Practitioner performs therapy → marks session complete
    (records after notes, oils used, pain levels)
        ↓
11. Patient receives session completed email with improvement
        ↓
12. Patient views treatment progress (% completion + pain chart)
        ↓
13. Patient submits feedback → Practitioner writes opinions
```

---

## 🗄️ Database Models

```
UserProfile ──── User (Django built-in)
Patient ──────── User
Practitioner ─── User
Therapy
Appointment ──── Patient + Therapy + Practitioner
TreatmentPlan ── Patient + Practitioner
TreatmentSession ── TreatmentPlan + Therapy
Session ──────── Practitioner + Patient
Feedback ──────── Patient + Appointment
PatientOpinion ── Practitioner + Patient + Appointment
```

---

## 🔌 API Endpoints

### Auth
```
POST /api/auth/register/     - Register new user
POST /api/auth/login/        - Login and get JWT token
```

### Patient
```
GET  /api/therapies/                        - List all therapies
GET  /api/appointments/                     - Patient appointments
POST /api/appointments/book/                - Book appointment
POST /api/appointments/{id}/cancel/         - Cancel appointment
GET  /api/treatment-plans/                  - Patient treatment plans
GET  /api/feedback/                         - Patient feedbacks
POST /api/feedback/                         - Submit feedback
GET  /api/patient/opinions/                 - Doctor opinions
GET  /api/patient/profile/                  - Patient health profile
PUT  /api/patient/profile/                  - Update health profile
```

### Practitioner
```
GET  /api/practitioner/appointments/              - Assigned appointments
POST /api/practitioner/appointments/{id}/update/  - Complete appointment
GET  /api/practitioner/profile/                   - Practitioner profile
GET  /api/practitioner/opinions/                  - Patient opinions
POST /api/practitioner/opinions/                  - Add patient opinion
DELETE /api/practitioner/opinions/{id}/           - Delete opinion
GET  /api/treatment-plans/                        - Assigned plans
POST /api/treatment-sessions/create/              - Schedule session
PUT  /api/treatment-sessions/{id}/complete/       - Complete session
```

### Admin
```
GET  /api/admin/appointments/                     - All appointments
POST /api/admin/appointments/{id}/confirm/        - Confirm appointment
POST /api/admin/appointments/{id}/reject/         - Reject appointment
POST /api/admin/appointments/{id}/complete/       - Complete appointment
POST /api/admin/appointments/{id}/assign/         - Assign practitioner
GET  /api/admin/patients/                         - All patients
GET  /api/admin/practitioners/                    - All practitioners
GET  /api/admin/stats/                            - Dashboard statistics
POST /api/treatment-plans/create/                 - Create treatment plan
GET  /api/treatment-plans/                        - All treatment plans
```

---

## 📁 Project Structure

```
AyurCare (Frontend)
├── app/
│   ├── admin/
│   │   ├── _layout.tsx
│   │   └── dashboard.tsx        # Admin dashboard
│   ├── auth/
│   │   ├── login.tsx            # Login screen
│   │   └── register.tsx         # Registration screen
│   ├── patient/
│   │   └── home.tsx             # Patient dashboard
│   ├── practitioner/
│   │   └── home.tsx             # Practitioner dashboard
│   └── index.tsx                # Role selection screen
├── constants/
│   └── theme.ts
└── package.json

ayurcare_backend (Backend)
├── api/
│   ├── models.py                # Database models
│   ├── views.py                 # API logic
│   ├── urls.py                  # URL routing
│   ├── serializers.py           # Data serialization
│   └── admin.py
├── ayurcare_backend/
│   ├── settings.py              # Django settings
│   └── urls.py
└── manage.py
```

---

## 🚀 Setup & Installation

### Prerequisites
- Python 3.12+
- Node.js 18+
- npm or yarn
- Expo Go app (for mobile testing)

### Backend Setup

```bash
# Clone repository
git clone https://github.com/MMTapkire31/ayurcare-backend.git
cd ayurcare-backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Start server
python manage.py runserver 0.0.0.0:8000
```

### Frontend Setup

```bash
# Clone repository
git clone https://github.com/MMTapkire31/AyurCare.git
cd AyurCare

# Install dependencies
npm install

# Update BASE_URL in screens to your IP
# Change http://127.0.0.1:8000 to http://YOUR_IP:8000

# Start Expo
npx expo start
```

---

## 🔐 Environment Configuration

In `ayurcare_backend/settings.py`, configure email:

```python
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@gmail.com'
EMAIL_HOST_PASSWORD = 'your-app-password'
DEFAULT_FROM_EMAIL = 'your-email@gmail.com'
```

---

## 📊 Validations Implemented

| Validation | Description |
|---|---|
| Treatment plan requires confirmed appointment | Cannot create plan without confirmed appointment |
| Plan start date ≥ appointment date | Plan cannot start before appointment |
| Session date within plan dates | Sessions must be within treatment plan duration |
| Role-based access | Each role can only access their own data |
| JWT authentication | All protected routes require valid token |
| Unique username and email | No duplicate accounts |

---

## 🔮 Future Scope

- **Push Notifications** — Expo Notifications for real-time mobile alerts
- **SMS Reminders** — Twilio or Fast2SMS integration
- **Payment Integration** — Razorpay for online appointment fees
- **Video Consultation** — WebRTC for remote Ayurvedic consultations
- **AI Therapy Recommendation** — Based on patient symptoms and history
- **PostgreSQL** — Production-grade database
- **Celery + Redis** — Scheduled background tasks for reminder emails
- **Docker** — Containerized deployment

---

## 👨‍💻 Developed By

**Mayuri Tapkire**
B.Tech Computer Science & Engineering (Data Science)
VIT Pune

---

## 📄 License

This project is developed for academic purposes.

---

> 🌿 *"Bringing ancient Panchakarma wisdom to the digital age"*
