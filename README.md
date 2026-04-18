# SafeHer Final Year Project

SafeHer is a full-stack women safety application built for a final year project presentation and submission. The project includes a React frontend, a Node.js and Express backend, MongoDB integration, JWT authentication, SOS reporting, trusted contacts, alerts, and emergency support features.

## Project Structure

```text
safeher/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── frontend/
    ├── src/
    ├── public/
    └── vite.config.js
```

## Recommended Run Commands

Open two terminals from the project root and run:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

## Default Local URLs

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://127.0.0.1:5002`

## Submission Checklist

- Keep `safeher/backend/.env` configured with a working `MONGO_URI`
- Keep `safeher/frontend/.env` configured with `VITE_API_URL=http://127.0.0.1:5002`
- Verify login, registration, dashboard, SOS, resources, and profile screens
- Run the frontend build before submission
- Keep screenshots or demo slides ready for the final presentation

## Troubleshooting

### Frontend is not running

- Run `npm run dev:frontend` from the project root
- Confirm `safeher/frontend/node_modules` exists
- Confirm port `5173` is free

### Backend is not running

- Run `npm run dev:backend` from the project root
- Check that `safeher/backend/.env` contains a valid `MONGO_URI`
- Check that `JWT_SECRET` is present
- If MongoDB is unavailable, the server may still start in degraded mode, but database-backed features will not work correctly

### Frontend cannot connect to backend

- Make sure the backend is running on port `5002`
- Make sure `VITE_API_URL` points to `http://127.0.0.1:5002`
- Restart the frontend after changing `.env`

## Presentation Tip

For your final presentation, start the backend first, then the frontend, and keep one test account ready so you can quickly demonstrate the main flow without setup delays.
