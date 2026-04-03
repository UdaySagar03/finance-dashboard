#  Finance Dashboard UI

A responsive and interactive finance dashboard built using **React** and **JavaScript**. This application helps users track financial activity, visualize spending patterns, and manage transactions through a clean, modern interface.

---

##  Live Demo

 [View Project Live](https://finance-dashboard-ochre-six.vercel.app/)

---

## ⚙️ Setup and Execution

Follow these steps to run the project locally:

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/finance-dashboard.git
```

### 2. Navigate to Project Directory
```bash
cd finance-dashboard
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Open in Browser
```
http://localhost:5173/
```

---

##  Features Implemented

###  Dashboard Overview
- Summary Cards: View Total Balance, Income, and Expenses
- Line Charts: Track balance trends over time
- Pie Charts: Category-wise expense breakdown

###  Transaction Management
- View transactions: Date, Amount, Category, Type
- Filter: Income / Expense toggle
- Search: Find transactions by category

###  UI Logic & Insights
- Role-Based UI:
  - Viewer: Read-only access
  - Admin: Simulated management controls
- Insights:
  - Highest spending category
  - Expense summaries

###  Technical Highlights
- Fully responsive (Mobile, Tablet, Desktop)
- Built using CSS Grid and Flexbox
- State management using React Hooks (useState, useEffect)

---

##  Tech Stack

- Frontend: React.js
- Language: JavaScript (ES6+)
- Build Tool: Vite
- Charts: Recharts
- Styling: CSS3
- Deployment: Vercel

---

##  Project Structure

```plaintext
finance-dashboard/
├── public/
├── src/
│   ├── data/
│   │   └── mockData.js
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── package.json
├── vite.config.js
└── README.md
```

---

##  Build & Deployment

### Create Production Build
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

---

## Approach

- Efficiency: React functional components and hooks for performance
- Visualization: Recharts for scalable charts
- UI Design: Clean, minimal FinTech-style layout

---

## Future Roadmap

- [ ] CRUD Operations (Add/Edit/Delete Transactions)
- [ ] Backend Integration (Node.js / Firebase)
- [ ] Authentication (Login System)
- [ ] Data Export (CSV / PDF)
- [ ] Dark Mode
- [ ] Database Integration

---

##  Author

Uday Sagar

- LinkedIn: https://linkedin.com/in/upparaudaysagar  
- GitHub: https://github.com/your-username  

---

