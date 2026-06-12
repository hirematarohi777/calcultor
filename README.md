# CalcPro Premium - Premium Calculator SaaS

CalcPro Premium is a modern, premium SaaS calculator web application featuring a beautiful glassmorphic user interface inspired by Apple, Stripe, Linear, and Arc. It comes equipped with a subscription system using Razorpay, Clerk authentication, a scientific keyboard, automated step-by-step AI math explanations, and detailed usage analytics.

---

## Project Structure

- `/client` - React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion
- `/server` - Node.js + Express.js + Mongoose + MongoDB Atlas

---

## ⚡ Zero-Setup Developer Sandbox Mode

To allow immediate execution and testing, **CalcPro operates in Sandbox Mode by default** if environment variables are not supplied.
- **Payment Sandbox**: Upgrading triggers a custom interactive card form. Submitting simulates successful verification, upgrading the user to **Pro Plan** immediately.
- **Database Sandbox**: User credentials, transaction sheets, and calculations logs fall back to a high-speed In-Memory database.
- **AI Explainer Sandbox**: The AI Math Assistant uses a rule-based parser to provide detailed step-by-step Markdown math resolutions.

To activate the real integrations, configure the environment variables as described below.

---

## Configuration & Setup

### 1. Server Configuration
Navigate to the `server/` directory and configure the environment variables:
Create a `.env` file from `.env.example`:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 2. Client Configuration
Navigate to the `client/` directory and configure the environment variables:
Create a `.env` file from `.env.example`:
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxx
VITE_BACKEND_URL=http://localhost:5000
```

---

## Running Locally

To run the application locally, you will need to start both the server and client.

### Start the Backend Server
```bash
cd server
npm install
npm run dev
# Starts backend on http://localhost:5000
```

### Start the Frontend Client
```bash
cd client
npm install
npm run dev
# Starts frontend on http://localhost:5173
```
Open **http://localhost:5173** in your browser to experience CalcPro Premium!

---

## Key Features Implemented

1. **Floating Glassmorphic Card UI**: Gorgeous dark/light modes with animated shifting background meshes.
2. **Limit Checking (Free vs Pro)**: Automatically blocks calculations and scientific toggles after 3 daily operations for Free members, showing a premium upgrade modal.
3. **Scientific Calculator Keyboard**: Unlocks trigonometric (`sin`, `cos`, `tan`), base logs (`log`, `ln`), exponential power (`^`), root operations (`√`), brackets, and constants (`π`, `e`).
4. **Interactive History Log**: View past calculations and download calculation records as a formatted PDF report via `jsPDF`.
5. **AI Math Assistant**: Explains steps of past calculations or worded equations using dynamic markdown chats.
6. **Analytics Dashboard**: Tracks usage statistics, standard vs scientific distribution charts, and weekly calculations frequency.
