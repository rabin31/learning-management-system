# 📚 Learning Management System (LMS)

A full-stack Learning Management System built with **Next.js 15**, **Node.js / Express 5**, and **MongoDB**. It supports three roles — **Student**, **Instructor**, and **Admin** — with features spanning course management, video lessons, quizzes, eSewa payments, certificates, and rich analytics dashboards.

---

## 🌟 Features

### 👨‍🎓 Students
- Browse and enroll in courses (free or paid via eSewa)
- Watch video lessons and track progress
- Take quizzes and view scores
- Download completion certificates (after instructor approval)
- View personal enrollment history and progress

### 👨‍🏫 Instructors
- Create and manage courses with thumbnails and video lessons
- Build quizzes with multiple-choice questions
- Review student quiz attempts and approve certificates
- Track revenue from paid enrollments
- Manage instructor profile and settings

### 🛡️ Admins
- Full platform dashboard with analytics (users, courses, revenue, enrollments)
- Manage all users (promote, demote, delete)
- Oversee all courses, quizzes, and certificates
- Monitor monthly enrollment and revenue trends
- Platform-wide settings

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS v4 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 8 |
| Auth | JWT, bcryptjs, Google OAuth (`@react-oauth/google`) |
| Payments | eSewa Payment Gateway |
| File Uploads | Multer (profiles, thumbnails, videos) |
| PDF / Certs | jsPDF, html2canvas |
| Animations | GSAP |
| Icons | Lucide React |

---

## 📁 Project Structure

```
lms/
├── backend/                    # Express API server
│   ├── controllers/            # Route handlers
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   ├── enrollmentController.js
│   │   ├── quizController.js
│   │   ├── certificateController.js
│   │   ├── paymentController.js
│   │   ├── revenueController.js
│   │   └── userController.js
│   ├── middlewares/
│   │   ├── authMiddleware.js   # JWT verification
│   │   └── multerConfig.js     # File upload config
│   ├── models/                 # Mongoose schemas
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Lesson.js
│   │   ├── Enrollment.js
│   │   ├── Quiz.js
│   │   ├── QuizAttempt.js
│   │   └── Certificate.js
│   ├── routes/                 # Express routers
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── enrollmentRoutes.js
│   │   ├── quizRoutes.js
│   │   ├── adminQuizRoutes.js
│   │   ├── certificateRoutes.js
│   │   ├── esewaRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── revenueRoutes.js
│   │   ├── adminRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── esewaSignature.js   # eSewa HMAC signature helper
│   ├── storage/                # Uploaded files (git-ignored)
│   │   ├── profile/
│   │   ├── thumbnail/
│   │   ├── videos/
│   │   └── temp/
│   ├── .env
│   ├── index.js                # Server entry point
│   └── package.json
│
└── lms frontend/               # Next.js application
    ├── src/app/
    │   ├── page.tsx            # Landing page
    │   ├── layout.tsx
    │   ├── context/
    │   │   └── AuthContext.tsx # Global auth state
    │   ├── hooks/
    │   │   └── useAuth.ts
    │   ├── login/
    │   │   ├── user/
    │   │   ├── instructor/
    │   │   └── admin/
    │   ├── register/
    │   │   └── instructor/
    │   ├── courses/
    │   │   ├── page.tsx        # Course catalog
    │   │   └── [id]/page.tsx   # Course detail & lesson player
    │   ├── instructor/
    │   │   ├── dashboard/
    │   │   ├── addCourse/
    │   │   ├── courses/
    │   │   ├── quiz/
    │   │   ├── certificates/
    │   │   ├── revenue/
    │   │   └── settings/
    │   └── admin/
    │       ├── dashboard/
    │       ├── analytics/
    │       ├── users/
    │       ├── courses/
    │       ├── quiz/
    │       ├── certificates/
    │       ├── progress/
    │       ├── revenue/
    │       └── settings/
    ├── public/
    ├── .env.local
    └── package.json
```

---

## ⚙️ Prerequisites

- **Node.js** v18+
- **MongoDB** v6+ (local or Atlas)
- **npm** v9+
- An **eSewa merchant account** (for payment testing, sandbox credentials are provided)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/lms.git
cd lms
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/learning
JWT_SECRET=your_jwt_secret_here

# eSewa Payment Gateway (sandbox)
ESEWA_MERCHANT_CODE=EPAYTEST
ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
ESEWA_VERIFY_URL=https://rc-epay.esewa.com.np/api/epay/transaction/status/

# Base URL for redirect callbacks
BASE_URL=http://localhost:3001

# Optional: YouTube API (for video validation)
YOUTUBE_API_KEY=your_youtube_api_key
```

Start the backend server:

```bash
npm run dev
# Server runs on http://localhost:3000
```

### 3. Frontend Setup

```bash
cd "lms frontend"
npm install
```

Create a `.env.local` file in the `lms frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Start the frontend development server:

```bash
npm run dev
# App runs on http://localhost:3001
```

> **Note:** The frontend runs on port **3001** and the backend on port **3000**. Make sure `BASE_URL` in the backend `.env` points to the frontend origin.

---

## 🔐 Authentication

The app supports two login methods:

- **Email / Password** — JWT-based authentication with bcrypt password hashing
- **Google OAuth** — via `@react-oauth/google`

Three separate login portals exist:

| Role | Login URL |
|---|---|
| Student | `/login/user` |
| Instructor | `/login/instructor` |
| Admin | `/login/admin` |

Instructors self-register at `/register/instructor`. Admin accounts are created directly in the database or promoted by an existing admin.

---

## 💳 Payment Integration (eSewa)

Course payments are processed through **eSewa**, a popular Nepali digital wallet. The integration uses:

- HMAC-SHA256 signature generation for secure transaction initiation
- Server-side transaction status verification via eSewa's API
- Sandbox environment for development (`rc-epay.esewa.com.np`)

To test payments in sandbox mode use the eSewa test credentials provided in the `.env` example above.

---

## 📡 API Reference

All API endpoints are prefixed with `/api`.

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Login and receive JWT |
| POST | `/api/google-login` | Google OAuth login |

### Courses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses` | List all courses |
| POST | `/api/courses` | Create a course (instructor) |
| GET | `/api/courses/:id` | Get course details |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |

### Enrollment
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/enroll/:courseId` | Enroll in a course |
| GET | `/api/my-courses` | Student's enrolled courses |
| GET | `/api/enrollment/:courseId` | Enrollment details |
| PUT | `/api/enrollment/progress` | Update lesson progress |

### Quiz
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/quiz/:courseId` | Get quiz for a course |
| POST | `/api/quiz/:courseId/submit` | Submit quiz attempt |
| GET | `/api/quiz/:courseId/attempts` | View past attempts |

### Certificates
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/certificate/request` | Request a certificate |
| GET | `/api/certificate/my` | Student's certificates |
| PUT | `/api/certificate/:id/approve` | Approve certificate (instructor) |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Platform-wide statistics |
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id/role` | Change user role |
| DELETE | `/api/admin/users/:id` | Delete a user |
| GET | `/api/admin/courses` | List all courses |

### Payments (eSewa)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/esewa/initiate` | Initiate eSewa payment |
| GET | `/api/esewa/success` | Payment success callback |
| GET | `/api/esewa/failure` | Payment failure callback |

---

## 🗄️ Database Models

### User
```
name, email, password (hashed), role (student | instructor | admin), profilePicture
```

### Course
```
title, description, instructor (ref), lessons (ref[]), price, thumbnail, category, timestamps
```

### Enrollment
```
student (ref), course (ref), progress, completed, paymentDetails (method, amount, txnId), enrolledAt
```

### Quiz / QuizAttempt
```
Quiz: course (ref), questions (text, options, correctAnswer)
QuizAttempt: student, course, quiz, answers, score, passed, attemptedAt
```

### Certificate
```
student, course, enrollment, quizAttempt, certificateNumber, studentName, courseName,
instructorName, quizScore, isApproved, approvedAt, issuedAt
```

---

## 🧠 Algorithms Used

This project implements several non-trivial algorithms across the backend. Each is documented below with its location, purpose, and complexity.

---

### 1. Password Hashing — bcrypt (Adaptive Key Derivation)

**Location:** `backend/controllers/authController.js`

When a user registers, their password is hashed using **bcrypt** with a cost factor of 10. bcrypt internally uses the **Blowfish cipher** and intentionally slows down hashing as the cost factor increases, making brute-force attacks computationally expensive.

```js
const hashedPassword = await bcrypt.hash(password, 10); // Registration
const isMatch = await bcrypt.compare(password, user.password); // Login
```

- **Algorithm:** Eksblowfish (bcrypt)
- **Cost factor:** 10 (2^10 = 1,024 rounds)
- **Why:** Resistant to rainbow table and brute-force attacks

---

### 2. Authentication Token — JWT (HS256)

**Location:** `backend/controllers/authController.js`, `backend/middlewares/authMiddleware.js`

After a successful login, a **JSON Web Token (JWT)** is signed using the **HMAC-SHA256 (HS256)** algorithm. Every protected API route verifies this token via the `authMiddleware`.

```js
// Sign (login)
jwt.sign({ id, role, name, email }, process.env.JWT_SECRET, { expiresIn: '1d' });

// Verify (middleware)
jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => { ... });
```

- **Algorithm:** HMAC-SHA256
- **Structure:** `header.payload.signature` (Base64URL encoded)
- **Expiry:** 24 hours

---

### 3. Role-Based Access Control (RBAC)

**Location:** `backend/middlewares/authMiddleware.js`

After JWT verification, route access is controlled by comparing the decoded `role` claim against an allowlist. This is a simple but effective **set-membership check**.

```js
const authorizeRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403)...
};
```

- **Pattern:** Guard clause + allowlist
- **Roles:** `student`, `instructor`, `admin`
- **Complexity:** O(r) where r = number of allowed roles (effectively O(1) for small r)

---

### 4. Payment Signature — HMAC-SHA256

**Location:** `backend/utils/esewaSignature.js`

eSewa payments are secured by generating an **HMAC-SHA256 message authentication code** over the transaction parameters (amount, UUID, product code). The server also uses the same function to verify incoming callback signatures.

```js
const hmac = crypto.createHmac('sha256', secretKey);
hmac.update(message); // "total_amount=X,transaction_uuid=Y,product_code=Z"
return hmac.digest('base64');
```

- **Algorithm:** HMAC-SHA256
- **Output format:** Base64 encoded
- **Purpose:** Prevent transaction tampering and replay attacks

---

### 5. Video Progress Tracking — Interval Merging (Greedy Algorithm)

**Location:** `backend/controllers/enrollmentController.js` → `trackVideoProgress()`

This is the most algorithmically rich part of the system. The frontend periodically sends the intervals of video the student has watched. The backend accumulates these intervals, merges overlapping ones, and derives a true unique watch percentage.

**Step 1 — Sort intervals by start time:**
```js
const sorted = allSegments.sort((a, b) => a.startTime - b.startTime);
```

**Step 2 — Greedy merge of overlapping/adjacent intervals:**
```js
for (let i = 1; i < sorted.length; i++) {
  if (next.startTime <= current.endTime + SEGMENT_MERGE_TOLERANCE) {
    current.endTime = Math.max(current.endTime, next.endTime); // extend
  } else {
    merged.push(current); // commit interval, start new one
    current = next;
  }
}
```

**Step 3 — Sum only valid merged segments:**
```js
for (const segment of merged) {
  if (segment.isValid) totalUniqueWatchTime += segment.duration;
}
```

| Constant | Value | Purpose |
|---|---|---|
| `COMPLETION_THRESHOLD` | 85% | Minimum watch % to mark lesson complete |
| `AUTO_COMPLETE_THRESHOLD` | 95% | Auto-complete without quiz gate |
| `SEGMENT_MERGE_TOLERANCE` | 2 seconds | Merge segments within 2s of each other |
| `MIN_SEGMENT_DURATION` | 0.5 seconds | Discard micro-segments (noise) |

- **Algorithm type:** Greedy interval merging
- **Time complexity:** O(n log n) — dominated by the sort step
- **Space complexity:** O(n) for merged output

---

### 6. Skip Detection (Forward-Jump Validation)

**Location:** `backend/controllers/enrollmentController.js` → `trackVideoProgress()`

To prevent students from scrubbing through videos to fake completion, the backend compares `currentTime` against the last validated position. Any jump larger than 30 seconds is classified as a skip.

```js
const jump = currentTime - lastPosition; // watchedSegment.lastValidPosition
if (jump > SKIP_THRESHOLD) {           // SKIP_THRESHOLD = 30 seconds
  skipDetected = true;
  normalizedSegments.forEach(seg => { seg.isValid = false; });
  watchedSegment.segments = [];        // Discard all progress for this lesson
  watchedSegment.completionPercentage = 0;
  watchedSegment.lastValidPosition = 0;
}
```

Additionally, cumulative skip behaviour is tracked:
```js
watchedSegment.skipCount += 1;
watchedSegment.largestSkipSeconds = Math.max(largestSkipSeconds, jump);

// Block completion if student skipped excessively
const hasExcessiveSkips = skipCount > 5 || largestSkipSeconds > 120;
const legitimateCompletion = completionPercentage >= 85 && !hasExcessiveSkips;
```

- **Algorithm type:** Threshold-based anomaly detection
- **Complexity:** O(1) per request

---

### 7. Sequential Learning Enforcement

**Location:** `backend/controllers/enrollmentController.js` → `trackVideoProgress()`

Lessons must be completed in order. Before processing any progress update, the backend checks that the preceding lesson is legitimately complete. This is a **linear scan** over the ordered lesson list.

```js
const sortedLessons = enrollment.course.lessons.sort((a, b) => a.order - b.order);
const currentLessonIndex = sortedLessons.findIndex(l => l._id === lessonId);

if (currentLessonIndex > 0) {
  const prevLesson = sortedLessons[currentLessonIndex - 1];
  const prevWatched = enrollment.watchedSegments.find(ws => ws.lesson === prevLesson._id);
  if (!prevWatched?.legitimateCompletion) return 403; // blocked
}
```

- **Algorithm type:** Sequential gating via linear search
- **Complexity:** O(L) where L = number of lessons per course

---

### 8. Course Progress Calculation

**Location:** `backend/controllers/enrollmentController.js`

Overall course progress is computed as the ratio of legitimately completed lessons to total lessons, expressed as a percentage.

```js
const completedLessons = enrollment.watchedSegments
  .filter(ws => ws.legitimateCompletion).length;

enrollment.progress = Math.round((completedLessons / totalLessons) * 100);
```

The average per-lesson progress (for partial completion display) is calculated as:
```js
const sumPct = lessonsWithProgress.reduce((sum, lp) => sum + lp.progress, 0);
const progress = totalLessons > 0 ? Math.round(sumPct / totalLessons) : 0;
```

- **Algorithm type:** Ratio-based aggregation
- **Complexity:** O(L)

---

### 9. Quiz Scoring

**Location:** `backend/controllers/quizController.js` → `submitQuizAttempt()`

On quiz submission, each student answer is graded by comparing selected option IDs against the correct option IDs stored server-side (never exposed to the client).

```js
// Single-answer question
isCorrect = selectedOptionIds.length === 1 && correctOptionIds.includes(selectedOptionIds[0]);

// Multiple-select question (all correct options must match exactly)
const selectedSet = new Set(selectedOptionIds);
const correctSet  = new Set(correctOptionIds);
isCorrect = selectedSet.size === correctSet.size &&
            [...selectedSet].every(id => correctSet.has(id));

// Final score
const percentage = Math.round((totalPointsEarned / totalPoints) * 100);
const passed = percentage >= quiz.passingScore; // default: 70%
```

Certificate eligibility is updated on the enrollment record if the student passes:
```js
enrollment.bestQuizScore = Math.max(enrollment.bestQuizScore, percentage);
if (passed && enrollment.completed) enrollment.certificateEligible = true;
```

- **Algorithm type:** Set-equality check for multi-select; linear scan for single-select
- **Complexity:** O(Q × O) where Q = questions, O = options per question

---

### 10. Fisher-Yates Shuffle (Question & Option Randomisation)

**Location:** `backend/controllers/quizController.js` → `getQuizForCourse()`

When a quiz has `shuffleQuestions` or `shuffleOptions` enabled, the array is randomised using the **Fisher-Yates (Knuth) shuffle** — an unbiased in-place shuffling algorithm.

```js
const shuffleArray = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]; // swap
  }
  return a;
};
```

- **Algorithm:** Fisher-Yates (Knuth) shuffle
- **Time complexity:** O(n)
- **Space complexity:** O(n) — operates on a copy
- **Bias:** None (every permutation is equally likely)

---

### 11. Revenue Aggregation (MongoDB Aggregation Pipeline)

**Location:** `backend/routes/adminRoutes.js`, `backend/controllers/revenueController.js`

Platform-wide revenue is computed using MongoDB's aggregation pipeline, which performs a **group-and-sum** operation directly in the database layer.

```js
const revenueAgg = await Enrollment.aggregate([
  { $match: { 'paymentDetails.method': 'esewa' } },
  { $group: { _id: null, total: { $sum: '$paymentDetails.amount' } } }
]);
```

Monthly trends use a **time-bucketing** group stage:
```js
{ $group: {
    _id: { year: { $year: '$enrolledAt' }, month: { $month: '$enrolledAt' } },
    count: { $sum: 1 },
    revenue: { $sum: '$paymentDetails.amount' }
  }
},
{ $sort: { '_id.year': 1, '_id.month': 1 } }
```

- **Algorithm type:** MapReduce-style group aggregation
- **Execution:** Server-side inside MongoDB (not in Node.js memory)
- **Complexity:** O(N) where N = number of enrollment documents

---

### Algorithm Summary Table

| # | Algorithm | Category | Complexity | Location |
|---|---|---|---|---|
| 1 | bcrypt (Eksblowfish) | Cryptography | O(2^cost) | `authController.js` |
| 2 | JWT / HMAC-SHA256 | Cryptography | O(n) | `authController.js`, `authMiddleware.js` |
| 3 | Role-Based Access Control | Access Control | O(r) | `authMiddleware.js` |
| 4 | HMAC-SHA256 Payment Signing | Cryptography | O(n) | `esewaSignature.js` |
| 5 | Greedy Interval Merging | Greedy / Sorting | O(n log n) | `enrollmentController.js` |
| 6 | Skip / Anomaly Detection | Threshold Validation | O(1) | `enrollmentController.js` |
| 7 | Sequential Learning Gate | Linear Search | O(L) | `enrollmentController.js` |
| 8 | Progress Aggregation | Ratio Calculation | O(L) | `enrollmentController.js` |
| 9 | Quiz Scoring (Set Equality) | Set Operations | O(Q × O) | `quizController.js` |
| 10 | Fisher-Yates Shuffle | Randomisation | O(n) | `quizController.js` |
| 11 | Revenue Aggregation Pipeline | MapReduce / Grouping | O(N) | `adminRoutes.js`, `revenueController.js` |

---

## 📦 Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start with `--watch` (auto-restart on changes) |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---


## 👤 Author

Rabin Thapa

Built with ❤️ — contributions and feedback are welcome!
