<div align="center">

# 🎓 Academic Survival System

[![React](https://img.shields.io/badge/React-19-green?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-purple?logo=tailwindcss)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.x-orange?logo=vite)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**A lightweight, offline-first personal academic attendance and task tracker designed to prevent attendance-related academic failures with actionable insights and minimal manual effort.**

</div>

---

## 📖 Table of Contents

- [🎯 About the Project](#-about-the-project)
- [✨ Features](#features)
- [🛠 Tech Stack](#tech-stack)
- [🚀 Quick Start](#quick-start)
- [📖 Usage Guide](#usage-guide)
- [📊 How It Works](#how-it-works)
- [⚙️ Configuration](#configuration)
- [🧪 Testing](#testing)
- [📈 Roadmap](#roadmap)
- [🤝 Contributing](#contributing)
- [📄 License](#license)
- [📞 Contact](#contact)
- [🙏 Acknowledgments](#acknowledgments)

---

## 🎯 About the Project

The **Academic Survival System** solves the most critical academic problem: **attendance failures**. 

Most colleges have strict attendance requirements (75-80%), and missing classes can lead to academic penalties. This tool eliminates the guesswork by:

- **Tracking attendance** across all your subjects in real-time
- **Calculating exactly** how many classes you can safely skip (`Safe` status)
- **Telling you precisely** how many consecutive classes you must attend to recover (`Danger` status)
- **Managing tasks** (assignments, exams, projects) linked to each subject

**100% offline, zero setup, works instantly in your browser.**

---

## ✨ Features

### 📊 **Smart Attendance Tracking**
```
✅ Present/Absent logging per class
✅ Real-time percentage calculation
✅ Custom thresholds per subject (75%, 80%, etc.)
✅ Color-coded status (Safe/Danger)
```

### 💡 **Actionable Mathematical Insights**
```
🔢 "You can safely skip 3 more classes"
⚠️  "You must attend next 5 classes"
📈 Current: 72% (below 75% threshold)
```

### ✅ **Complete Task Management**
```
📝 Assignments, exams, projects
🔴 Priority levels (Low/Medium/High)
📅 Due dates with countdowns
📚 Subject-linked organization
```

### 📱 **Perfect UX**
```
✅ Fully responsive (mobile-first)
✅ Offline-first (localStorage)
✅ Modern, distraction-free UI
✅ Instant load (<100ms)
```

---

## 🛠 Tech Stack

| Category | Technology | Version |
|----------|------------|---------|
| **Frontend** | React | 19 |
| **Language** | TypeScript | Latest |
| **Styling** | Tailwind CSS | 3.x |
| **Icons** | Lucide React | Latest |
| **Build Tool** | Vite | 5.x |
| **Storage** | Browser localStorage | Native |
| **Bundle Size** | ~45KB gzipped | Optimized |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

```bash
# Clone the repository
git clone https://github.com/Rajveerx11/Academic-Survival-System.git
cd Academic-Survival-System

# Install dependencies
npm install

# Start development server
npm run dev
```

**Open [http://localhost:5173](http://localhost:5173) in your browser.**

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📖 Usage Guide

### 1. **Add Subjects**
```
1. Click "Add Subject"
2. Enter subject name (ex: "Data Structures")
3. Set required attendance (75%)
4. Save → Subject appears in dashboard
```

### 2. **Log Attendance**
```
1. Select subject
2. Mark Present/Absent for today's class
3. See instant percentage update
4. Get skip/attend recommendations
```

### 3. **Manage Tasks**
```
1. Select subject → "Add Task"
2. Enter task name, due date, priority
3. Tasks appear with countdown timers
```

### Example Workflow
```
Math (78%) ✅ Safe: Skip 2 more classes
Physics (72%) ⚠️ Danger: Attend next 4 classes
-  Assignment due: Apr 25 (High)
-  Midterm: May 2 (High)
```

---

## 📊 How It Works

### Attendance Math
```
Current % = (Present Classes / Total Classes) × 100
Safe Skips = Floor[(Required% × TotalClasses - PresentClasses) / (100 - Required%)]

Example:
Required: 75%, Total: 40 classes, Present: 28
Safe Skips = Floor[(0.75×40 - 28) / (100-75)] = 2 classes
```

### Recovery Math
```
Classes Needed = Ceil[(Required% × TotalClasses - PresentClasses) / Required%]

Example:
Required: 75%, Total: 40, Present: 28
Classes Needed = Ceil[(30 - 28) / 0.75] = 4 consecutive classes
```

---

## ⚙️ Configuration

All data stored in `localStorage`. To reset:

```javascript
localStorage.clear()
```

**Customize thresholds per subject** (no global config needed).

---

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

*(Tests will be added in v2.0)*

---

## 📈 Roadmap

| Feature | Status | Target |
|---------|--------|--------|
| PWA Install | 🔄 In Progress | v1.1 |
| Export/Import | ⏳ Planned | v1.2 |
| Study Analytics | ⏳ Planned | v2.0 |
| Cloud Sync | ⏳ Planned | v3.0 |
| Mobile App | ⏳ Planned | v4.0 |

See the [open issues](https://github.com/Rajveerx11/Academic-Survival-System/issues) for ways to contribute.

---

## 🤝 Contributing

Contributions welcome! Read our [Contributing Guide](CONTRIBUTING.md) to get started.

1. Fork the repo
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Open Pull Request

**Please adhere to [coding standards](CODE_OF_CONDUCT.md).**

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 📞 Contact

**Rajveer Vadnal**  
📧 [rajveer11vadnal@gmail.com](mailto:rajveer11vadnal@gmail.com)  
🆔 [@Rajveerx11](https://github.com/Rajveerx11)  
📍 Solapur, Maharashtra, India  

**Project Link**: [https://github.com/Rajveerx11/Academic-Survival-System](https://github.com/Rajveerx11/Academic-Survival-System)

---

<div align="center">

⭐ **Star this repo if it helps you survive your semester!**  
📱 **Deployed version coming soon...**

</div>
