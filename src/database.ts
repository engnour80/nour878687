import sqlite3 from 'better-sqlite3';
import path from 'path';

// Initialize SQLite database
const db = new sqlite3(path.resolve(process.cwd(), 'database.db'));
db.pragma('journal_mode = WAL');

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    student_name TEXT NOT NULL,
    image_data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Insert default settings
const defaultSettings = {
  site_title: 'معرض عدسة السلام',
  hero_title: 'معرض عدسة السلام الطلابي',
  hero_subtitle: 'مبادرة فنية بعدسة الطلاب للتوعية بمخاطر التطرف العنيف وبناء مجتمع متسامح ينبذ الكراهية.',
  about_text: 'معرض "عدسة السلام" هو مبادرة طلابية رائدة تهدف إلى استخدام الفن والتصوير الفوتوغرافي كأداة فعالة للتوعية بمخاطر التطرف العنيف وتعزيز قيم التسامح والتعايش السلمي في المجتمع.',
  contact_address: 'مدرسة الأمل الثانوية، شارع السلام، المدينة',
  contact_email: 'contact@peace-lens.edu',
  contact_phone: '+964 123 456 7890'
};

const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
for (const [key, value] of Object.entries(defaultSettings)) {
  insertSetting.run(key, value);
}

// Insert default admin if not exists (password: admin123)
const adminExists = db.prepare('SELECT * FROM admin WHERE username = ?').get('admin');
if (!adminExists) {
  db.prepare('INSERT INTO admin (username, password) VALUES (?, ?)').run('admin', 'admin123');
}

// Insert some default photos if the table is empty
const photoCount = db.prepare('SELECT COUNT(*) as count FROM photos').get() as { count: number };
if (photoCount.count === 0) {
  const insertPhoto = db.prepare('INSERT INTO photos (title, description, student_name, image_data) VALUES (?, ?, ?, ?)');
  
  // Placeholder images using picsum
  const placeholders = [
    {
      title: 'أمل من بين الركام',
      description: 'صورة تعبر عن الأمل الذي يولد من رحم المعاناة، وتؤكد على أن السلام هو الخيار الوحيد لبناء مستقبل مشرق.',
      student_name: 'أحمد محمد',
      image_data: 'https://picsum.photos/seed/peace1/800/600'
    },
    {
      title: 'أيدي متشابكة',
      description: 'لوحة فنية تظهر تكاتف أفراد المجتمع بمختلف أطيافهم للوقوف في وجه التطرف ونبذ العنف.',
      student_name: 'سارة علي',
      image_data: 'https://picsum.photos/seed/peace2/800/600'
    },
    {
      title: 'نور العلم',
      description: 'التعليم هو السلاح الأقوى لمحاربة الجهل والتطرف. هذه الصورة تجسد دور المدرسة في تنوير العقول.',
      student_name: 'عمر خالد',
      image_data: 'https://picsum.photos/seed/peace3/800/600'
    }
  ];

  for (const p of placeholders) {
    insertPhoto.run(p.title, p.description, p.student_name, p.image_data);
  }
}

export default db;
