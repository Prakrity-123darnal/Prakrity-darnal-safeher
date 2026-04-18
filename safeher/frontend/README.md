# SafeHer Frontend

React + Vite frontend for the SafeHer women safety application.

## Main Features

- User login and registration
- Admin login and registration
- Dashboard, SOS, map, alerts, resources, and profile pages
- Protected routing for users and admins
- Axios API integration with JWT token support

## Local Run

1. Create `.env` from `.env.example` if needed.
2. Make sure the backend is running on `http://127.0.0.1:5002`.
3. Start the frontend:

```bash
npm run dev
```

The development server runs on `http://127.0.0.1:5173`.

## Build

```bash
npm run build
```

## Notes

- The frontend reads the backend base URL from `VITE_API_URL`.
- If the backend URL changes, update the `.env` file before presenting or submitting.
