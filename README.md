# SkillSwap - A Skill Exchange Platform

## Assessment Details

### Team Introduction
We are a dedicated team of junior software engineers, passionate about creating community-driven applications that foster learning and professional development.

### Idea Pitching
**SkillSwap** is a dynamic platform designed to facilitate knowledge sharing. Users can offer their expertise (e.g., coding, design) and request skills they wish to learn in return. By connecting users based on complementary needs, SkillSwap creates an ecosystem for mutual growth.

### Project Planning
Project management was conducted using Agile methodologies. We defined roles such as Frontend Developer, Backend Developer, and QA Tester. We utilized tools to track user stories and progress across iterative development sprints.

### Requirements Elicitation
Key requirements were gathered through user stories and prototypes:
- **User Story 1:** As a user, I want to create an account so I can list my skills.
- **User Story 2:** As a learner, I want to search for users skilled in specific areas to send them a request.
- **Prototype:** High-fidelity wireframes guided the UI/UX, prioritizing a premium dark/light mode aesthetic mimicking enterprise applications.

### Refinement and Specification
Based on initial requirements, we structured our specification to include: User Authentication (bcrypt), Skill Matching (MongoDB queries), and Session Management (express-session). We finalized our mockups to ensure intuitive navigation.

### Further Refinement
After gathering early feedback metrics, we refined the search algorithm (using Regex for case-insensitive matching) and consolidated skills into dynamic arrays under the User model for flexible expansion. We also separated our view templates to use a consistent App-Sidebar vs Public-Navbar layout mechanism.

### High-level Design
SkillSwap follows a robust Model-View-Controller (MVC) architectural pattern:
- **Client (Browser):** Renders HTML/CSS/JS via EJS templating.
- **Server (Express):** Handles routing, business logic, and session parsing.
- **Database (MongoDB Atlas):** Persistent cloud storage for Users and Requests data structures.

### Low-level Design
**Database Schema:**
- `User`: Schema includes `name`, `email`, `password`, `offeredSkills`, and `requestedSkills`.
- `Request`: Schema tracks `sender`, `receiver`, `status` (Pending, Accepted, Declined, Cancelled), and `message`.

**Security Measures:** Passwords hashed with `bcryptjs`, route protection via `ensureAuth` middleware, and the MongoDB connection string stored securely via environment variables (`.env`).

### Programming Phase
Code is modularized using Express routers. Clean coding practices were maintained, separating database models from route handlers. Reusable EJS partials (`header.ejs`, `footer.ejs`) prevent code duplication and intelligently swap layouts depending on the user's logged-in state.

### Algorithm Implementation
Skill-based matching utilizes selective algorithmic queries. We implemented robust search filtering to match requested skills against an offered skill database efficiently (`$regex` matching in MongoDB) while excluding the currently logged-in user from the results pool to avoid self-referencing.

### Security Implementation
We have rigorously implemented:
1. **Password Hashing:** Utilizing bcrypt with secure salt rounds.
2. **Session Security:** `express-session` backed with MongoDB Store (`connect-mongo`) to securely retain session state across server restarts.
3. **Authorization:** Explicit ownership checks prevent users from deleting or altering requests (`Accepted`, `Declined`) they are not a participant in.

### Ethical Considerations
SkillSwap adheres to data privacy best practices. We strictly collect only necessary information (email, name, skills) and do not utilize invasive analytics. Passwords are never stored or logged in plain text.

### Testing Phase
We performed:
- **Unit Testing:** Verified logic for password hashing and skill array restructuring from form inputs.
- **Integration Testing:** Ensuring MongoDB correctly pushes/pulls User sub-documents (skills array mutations).
- **Manual QA Testing:** Simulated the entire core user journey (Sign up -> Add Skill -> Browse -> Send Request -> Accept).

### Quality Assurance
Code quality is maintained via consistent formatting, utilizing semantic HTML, and utilizing a sophisticated twin-CSS approach (`style.css` for public auth UI, `app.css` for protected dashboard views). Edge cases, like registering an already registered email, default to standard error handling paradigms.

### Deployment Strategies
The application is containerized utilizing Docker. We created a `Dockerfile` and `docker-compose.yml` to ensure seamless deployment across any environment. For server delivery, CI/CD can be integrated via GitHub Actions.

### Maintenance and Future Trends
Future iterations will include:
- Real-time WebSockets integration for direct messaging.
- A rating/review system for completed skill exchange sessions.
- Video calling integration directly within the platform.

---

## Project Structure

```text
SkillSwap/
├── models/
│   ├── Request.js          # Mongoose schema for skill requests
│   └── User.js             # Mongoose schema for user accounts & skills
├── public/
│   └── css/
│       ├── app.css         # Styling for the authenticated dashboard UI
│       └── style.css       # Styling for public facing auth/landing pages
├── routes/
│   ├── auth.js             # API routes for Login, Register, Logout
│   ├── index.js            # Core page routes (Dashboard, Landing)
│   ├── requests.js         # API routes for fetching/updating requests
│   └── users.js            # API routes for Browse, Profile, Skills, Settings
├── views/
│   ├── partials/
│   │   ├── footer.ejs      # Reusable footer logic
│   │   └── header.ejs      # Reusable navbar & app sidebar logic
│   ├── browse.ejs          # Search users layout
│   ├── dashboard.ejs       # Authenticated home page
│   ├── index.ejs           # Public hero landing page
│   ├── login.ejs           # Login form layout
│   ├── profile.ejs         # Public user profile view
│   ├── register.ejs        # Advanced setup & registration form
│   ├── requests.ejs        # Request manager layout
│   ├── settings.ejs        # Profile management form
│   └── skills.ejs          # Skill addition / deletion layout
├── Dockerfile              # Docker container setup instructions
├── docker-compose.yml      # Orchestration for containerized environments
├── package.json            # Node.js dependencies
└── server.js               # Express application entrypoint
```

---

## API & Route Documentation

### 1. Public Core Routes (`routes/index.js`)
- `GET /` — Renders the landing page (`index.ejs`).
- `GET /dashboard` — Renders the authenticated dashboard overview, fetching limited top 'Recommended Exchanges' (`dashboard.ejs`).
- `GET /login` — Serves login page.
- `GET /register` — Serves registration form.

### 2. Authentication API (`routes/auth.js`)
- `POST /auth/register` — Validates form data, hashes the password, creates a new `User`, establishes a session, and redirects to dashboard.
- `POST /auth/login` — Verifies email/password constraints. Reconstructs session on match.
- `GET /auth/logout` — Destroys the current user session and clears the cookie.

### 3. User & Skill Routes (`routes/users.js`)
*Note: These routes intercept utilizing an internal `ensureAuth` middleware.*
- `GET /users/browse` — Queries all users (excluding self) with an optional `$regex` text query param on `offeredSkills.name` and serves the `browse.ejs` layout.
- `GET /users/profile/:id` — Fetches a specific user profile by MongoDB ObjectId and renders it securely.
- `GET /users/settings` — Serves the settings management UI for the logged-in user.
- `POST /users/settings/update` — Performs an atomic update against the `User` document for `bio`, `name`, and `contactInfo`.
- `GET /users/skills` — Serves the UI for modifying offered/requested arrays.
- `POST /users/skills/update` — Reconstructs the Request/Offer arrays and overwrites them for the current User document.

### 4. Request Manager API (`routes/requests.js`)
*Note: These routes intercept utilizing an internal `ensureAuth` middleware.*
- `GET /requests` — Uses `.populate()` to fetch all active incoming and outgoing requests associated with the Session's `userId`. Renders `requests.ejs`.
- `POST /requests/new` — Validates to prevent self-requests, then spins up a fresh `Request` document bounded to the `sender_id` and `receiver_id`.
- `POST /requests/update/:id` — Accepts payload status (`Accepted`, `Declined`, or `Cancelled`). Enforces strict permission gating (Receiver only modifies Accepted/Declined, Sender only modifies Cancelled).

---

## Local Development Guide

### Prerequisites
- Node.js (v18+)
- MongoDB Base (Atlas or Local Cluster)

### Installation
1. Clone the repository locally.
2. Run `npm install` to download node module dependencies (express, mongoose, bcryptjs, ejs, etc).
3. Create a `.env` file in the root directory and configure the environment variables:
   ```env
   PORT=3000
   MONGODB_URI=your_secure_mongodb_connection_string
   SESSION_SECRET=your_secure_randomly_generated_secret
   ```
4. Run the project in development mode utilizing `npm run dev`.

*(Note: Never commit your `.env` file. It has been appropriately added to the `.gitignore` mapping.)*
