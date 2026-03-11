import express from 'express';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import db from './src/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-student-gallery';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 image uploads
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // API Routes
  
  // Settings Routes
  app.get('/api/settings', (req, res) => {
    try {
      const settings = db.prepare('SELECT * FROM settings').all();
      const settingsObj = settings.reduce((acc: any, curr: any) => {
        acc[curr.key] = curr.value;
        return acc;
      }, {});
      res.json(settingsObj);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/settings', authenticateToken, (req, res) => {
    const settings = req.body;
    const stmt = db.prepare('UPDATE settings SET value = ? WHERE key = ?');
    const insertStmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');

    try {
      db.transaction(() => {
        for (const [key, value] of Object.entries(settings)) {
          insertStmt.run(key, value as string);
          stmt.run(value as string, key);
        }
      })();
      res.json({ message: 'تم تحديث الإعدادات بنجاح' });
    } catch (error: any) {
      console.error('Settings update error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Login
  app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const admin = db.prepare('SELECT * FROM admin WHERE username = ? AND password = ?').get(username, password);
    
    if (admin) {
      const token = jwt.sign({ id: (admin as any).id, username }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token });
    } else {
      res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }
  });

  // Middleware to verify token
  function authenticateToken(req: any, res: any, next: any) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'غير مصرح لك بالدخول' });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً' });
      req.user = user;
      next();
    });
  }

  // Get all photos
  app.get('/api/photos', (req, res) => {
    const photos = db.prepare('SELECT * FROM photos ORDER BY created_at DESC').all();
    res.json(photos);
  });

  // Add a photo (Protected)
  app.post('/api/photos', authenticateToken, (req, res) => {
    const { title, description, student_name, image_data } = req.body;
    
    if (!title || !student_name || !image_data) {
      return res.status(400).json({ error: 'الرجاء تعبئة جميع الحقول المطلوبة' });
    }

    try {
      const stmt = db.prepare('INSERT INTO photos (title, description, student_name, image_data) VALUES (?, ?, ?, ?)');
      const info = stmt.run(title, description, student_name, image_data);
      res.status(201).json({ id: info.lastInsertRowid, message: 'تمت إضافة الصورة بنجاح' });
    } catch (error: any) {
      console.error('Error adding photo:', error);
      res.status(500).json({ error: error.message || 'حدث خطأ أثناء إضافة الصورة' });
    }
  });

  // Update a photo (Protected)
  app.put('/api/photos/:id', authenticateToken, (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { title, description, student_name, image_data } = req.body;
    
    try {
      if (image_data) {
        const stmt = db.prepare('UPDATE photos SET title = ?, description = ?, student_name = ?, image_data = ? WHERE id = ?');
        stmt.run(title, description, student_name, image_data, id);
      } else {
        const stmt = db.prepare('UPDATE photos SET title = ?, description = ?, student_name = ? WHERE id = ?');
        stmt.run(title, description, student_name, id);
      }
      res.json({ message: 'تم تحديث الصورة بنجاح' });
    } catch (error: any) {
      console.error('Error updating photo:', error);
      res.status(500).json({ error: error.message || 'حدث خطأ أثناء تحديث الصورة' });
    }
  });

  // Delete a photo (Protected)
  app.delete('/api/photos/:id', authenticateToken, (req, res) => {
    const id = parseInt(req.params.id, 10);
    
    try {
      const stmt = db.prepare('DELETE FROM photos WHERE id = ?');
      stmt.run(id);
      res.json({ message: 'تم حذف الصورة بنجاح' });
    } catch (error: any) {
      console.error('Error deleting photo:', error);
      res.status(500).json({ error: error.message || 'حدث خطأ أثناء حذف الصورة' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  // Global error handler to ensure JSON responses
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('Global error:', err);
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'حجم الصورة كبير جداً. يرجى اختيار صورة بحجم أقل.' });
    }
    res.status(err.status || 500).json({ error: err.message || 'حدث خطأ داخلي في الخادم' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
