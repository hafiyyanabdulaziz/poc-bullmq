import express from 'express';
import multer from 'multer';
import { Queue } from 'bullmq';
import { initDb } from './db.js';
import { redisConfig } from './config.js';

const upload = multer({ dest: 'uploads/' });
const app = express();
const port = 3000;

const myQueue = new Queue('convert', {
  connection: redisConfig
});

const db = await initDb();

app.post('/upload', upload.single('file'), async (req, res) => {
  const filename = req.file.filename;

  const now = new Date().toISOString();

  const { lastID } = await db.run(
    'INSERT INTO uploads (filename, status, created_at, updated_at) VALUES (?, ?, ?, ?)',
    [filename, 'uploaded', now, now]
  );

  // Tambah job ke queue
  await myQueue.add('convert-to-pdf', {
    id: lastID,
    filename
  });

  res.json({ success: true, id: lastID });
});

app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});
