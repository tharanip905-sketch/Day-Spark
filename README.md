# MediTask — Crimson Healthcare Task Management

MediTask is a full-stack healthcare task and care management web application built with **React.js**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB**.

## Color Theme

- **Crimson Red**: `#8B1221`
- **Dark Burgundy**: `#24060B`
- **Near Black**: `#0B080A`
- **White**: `#FFFFFF`

## Features & Pages

- **Login & Registration**: JWT authentication, `bcryptjs` password hashing, Show/Hide password, Remember Me, Forgot/Reset Password flow.
- **Dashboard**: Care summary KPIs, medication adherence, upcoming doctor visits, and Crimson care plan progress bar.
- **Healthcare Tasks**: Add, edit, delete, toggle completion, priority levels (`High`, `Medium`, `Low`), healthcare categories, search, filter, and sort.
- **Medication Management**: Track prescriptions, dosages, frequencies, schedule times, and mark daily doses taken.
- **Doctor Appointments**: Schedule and manage specialist consultations, clinic/telehealth locations, and visit statuses.
- **Health Checkups**: Track preventive screenings, lab panels, dental, and vision exams.
- **Wellness Tracker**: Log daily hydration, sleep hours, steps, active minutes, heart rate, and mood.
- **Calendar**: Monthly view displaying healthcare tasks, doctor appointments, and checkups.
- **Analytics**: 7-day healthcare productivity bar chart, completion ring chart, and priority breakdown.
- **Profile & Settings**: Profile management, Crimson Noir / Deep Burgundy / Obsidian Rose dark theme settings, and password updates.
- **Logout Confirmation**: Modal popup with **Yes, Logout** and **Cancel** buttons.

## Running Locally

### 1. Backend API
Set `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string before starting the API. Do not commit the `.env` file.

```bash
cd backend
npm install
npm run dev
```
Runs at `http://localhost:5000`.
To seed an optional demo account locally, set `DEMO_ACCOUNT_PASSWORD` in `backend/.env`. Without it, demo account creation is skipped.

### 2. Frontend App
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`.

### 3. Tests & Build
```bash
cd backend && npm test
cd frontend && npm run build
```
