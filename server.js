const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// إعداد مجلد رفع الملازم
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// تسجيل الدخول (غيّر كلمة المرور من هنا أو من إعدادات Render)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'MG2027';

app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, message: 'تم تسجيل الدخول بنجاح' });
  }
  return res.status(401).json({ success: false, message: 'كلمة المرور غير صحيحة' });
});

// جلب النماذج الاسترشادية (1-6)
app.get('/api/models', (req, res) => {
  const filePath = path.join(__dirname, 'server', 'guidance_models.json');
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'تعذر قراءة ملف النماذج الاسترشادية' });
    }
    res.json(JSON.parse(data));
  });
});

// رفع ملفات PDF
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'لم يتم اختيار ملف' });
  }
  res.json({
    success: true,
    message: 'تم رفع الملزمة بنجاح على السيرفر',
    filename: req.file.filename,
    teacher: req.body.teacher || '',
    title: req.body.title || ''
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`MG Platform server running on port ${PORT}`);
});
                                   
