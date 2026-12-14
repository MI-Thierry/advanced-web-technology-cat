# RP/FYP Portal

Final Year Project portal for RP Musanze College: Node.js, Express, EJS, MySQL (mysql2) and Sequelize.

## Run
1. Start **MySQL** in XAMPP (user `root`, no password; change it in `config/db.js` if yours differs).
2. `npm install`
3. `npm start`, then open http://localhost:3000 (it builds the Tailwind CSS first; use `npm run dev` while editing to rebuild CSS and restart on changes)

The `FYP` database and its tables are created automatically on first start, with sample data (see `seed.js`): options, departments, 4 students, 7 projects, supervisors and messages.

## Accounts
- **Student**: create an account at `/register`, then log in with your registration number and password.
- **Program office**: `/admin/login`, username `admin`, password `admin123` (set in `routes/admin.js`).
- **Sample students**: `22RP00101` to `22RP00104`, password `password123`.
