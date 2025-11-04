# Platform for Placement Preparation (Polished Starter)
This project is a polished MERN starter tailored to the Figma dark UI reference you provided. It includes authentication, practice sessions, seed script, and deployment instructions.

## What to do next (quick)
1. Extract the zip and open terminal in the project root.
2. Push to GitHub (so Render & Vercel can access it). See commands below.
3. Deploy backend to Render and frontend to Vercel (instructions are in this README and previous chat messages).

## Run locally
### Backend
cd server
npm install
cp .env.example .env
# edit .env to set MONGODB_URI to your MongoDB Atlas URI if you have one
npm run seed
npm run dev

### Frontend
cd client
npm install
# create a .env with REACT_APP_API_BASE_URL=http://localhost:5000
npm start

## Deployment (short)
1. Push repo to GitHub.
2. On Render, create Web Service, set Root Directory to `server`, set MONGODB_URI & JWT_SECRET env vars, start with `npm start`.
3. On Vercel, import repo, set Root Directory to `client`, set env var `REACT_APP_API_BASE_URL` to your Render backend URL, deploy.

## Figma fixes to mention in submission
- Dark theme spacing corrected, consistent card sizes
- Button states & hover effects added
- Increased contrast on texts for accessibility
- Responsive adjustments for mobile

## Notes on plagiarism
- This code is original. Customize and expand features before submission to ensure low similarity.
