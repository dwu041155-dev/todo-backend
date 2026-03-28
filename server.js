const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3001;

// 允许跨域（前端和后端不同域名时必须）
app.use(cors());
// 解析 JSON 格式的请求体
app.use(express.json());

// 连接 SQLite 数据库（文件会自动创建）
const db = new sqlite3.Database('./todos.db');
// 创建表（如果不存在）
db.run(`CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  completed BOOLEAN DEFAULT 0
)`);

// ---------- API 路由 ----------
// 获取所有待办
app.get('/todos', (req, res) => {
  db.all('SELECT * FROM todos', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// 添加一条待办
app.post('/todos', (req, res) => {
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ error: 'Text is required' });
    return;
  }
  db.run('INSERT INTO todos (text) VALUES (?)', [text], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    // 返回新创建的待办（包含自动生成的 id）
    res.json({ id: this.lastID, text, completed: 0 });
  });
});

// 启动服务器
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});