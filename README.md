# 📋 Robust Kanban Board

A lightweight, responsive Kanban board built with **HTML**, **CSS**, and **Vanilla JavaScript**. It supports drag-and-drop task management, inline editing, persistent storage with Local Storage, and a clean Trello-inspired interface. :contentReference[oaicite:0]{index=0} :contentReference[oaicite:1]{index=1}

## ✨ Features

- 📌 Three workflow columns:
  - To Do
  - In Progress
  - Done
- ➕ Add new cards
- ✏️ Inline card editing
- 🗑️ Delete cards with confirmation
- 🔄 Drag and drop cards between columns
- ↕️ Reorder cards within the same column
- 💾 Automatic Local Storage persistence
- 📊 Live task counters
- 📱 Responsive layout for smaller screens
- 🎨 Clean and modern UI inspired by Kanban/Trello boards :contentReference[oaicite:2]{index=2}

---

## 📂 Project Structure

```
.
├── index.html      # Application layout
├── style.css       # Styling
├── script.js       # Application logic
└── README.md
```

---

## 🚀 Getting Started

1. Clone the repository:

```bash
git clone https://github.com/yourusername/kanban-board.git
```

2. Navigate into the project:

```bash
cd kanban-board
```

3. Open `index.html` in your browser.

No installation or build tools are required.

---

## 🛠️ Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript (ES6)
- Browser Local Storage API

---

## 📖 How to Use

### Add a Task

- Type a task into any column's input field.
- Click **Add** or press **Enter**.

### Edit a Task

- Click on the task text.
- Modify it.
- Click outside the card or press **Enter** to save.

### Delete a Task

- Click the **×** button.
- Confirm deletion.

### Move Tasks

Simply drag a card:

- Between columns
- Above or below other cards
- Reorder within the same column

All changes are automatically saved.

---

## 💾 Data Persistence

The application stores all tasks in your browser using **Local Storage**, so refreshing or reopening the page keeps your board intact until browser storage is cleared. :contentReference[oaicite:3]{index=3}

---

## 📱 Responsive Design

On smaller screens, the board automatically switches from a horizontal layout to a vertical stacked layout for improved usability. :contentReference[oaicite:4]{index=4}

---

## Future Improvements

Potential enhancements include:

- Dark mode
- Due dates
- Labels & priorities
- Search and filtering
- Multiple boards
- User authentication
- Cloud synchronization
- Mobile touch drag support

---

## License

This project is open source and available under the MIT License.

---

## Author

Developed using HTML, CSS, and JavaScript.
