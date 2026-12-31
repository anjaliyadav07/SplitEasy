# SplitEasy 💸

**Smart Expense Sharing – Split expenses. Simplify payments.**

SplitEasy is a MERN stack application that helps groups manage shared expenses, track balances and calculate settlements automatically.

## Features

- **Authentication:** Secure registration and login using JWT.
- **Group Management:** Create groups and manage members.
- **Expense Tracking:** Add, view and delete shared expenses.
- **Balance Calculation:** Track individual contributions and outstanding balances.
- **Smart Settlements:** Automatically calculate who pays whom and how much.
- **Responsive Dashboard:** Dark-themed interface with emerald accents.

## Tech Stack

| Frontend | Backend | Database & Tools |
|---|---|---|
| React.js | Node.js | MongoDB Atlas |
| Vite | Express.js | Mongoose |
| Tailwind CSS | JWT | Axios |
| Lucide React | REST APIs | Git & GitHub |

## Settlement Algorithm

SplitEasy calculates each member's equal share, determines their net balance and matches debtors with creditors to minimize the number of required transactions.

## Screenshots

Add screenshots of your dashboard, expenses, balances and settlement screen in a `screenshots/` folder.

## Installation

**1. Clone the repository**

```bash
git clone https://github.com/anjaliyadav07/SplitEasy.git
cd SplitEasy
```

**2. Install backend dependencies**

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

**3. Install frontend dependencies**

```bash
cd ../client
npm install
npm run dev
```

Start the backend using its configured npm start script.

## Testing

Run settlement algorithm tests from the `server` directory:

```bash
node --test tests/settlements.test.js
```

## Deployment

- **Frontend:** Vercel
- **Backend:** [Render](https://spliteasy-backend-45bi.onrender.com)
- **Database:** MongoDB Atlas

**Live Demo:** [Add your Vercel URL here]

## Author

**Anjali Yadav**

B.Tech – Computer Science and Engineering (AI)

[GitHub](https://github.com/anjaliyadav07)

---

*SplitEasy – Better together. Smarter with money.*