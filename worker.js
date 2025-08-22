import { Worker } from 'bullmq';
import path from 'path';
import fs from 'fs';
import { initDb } from './db.js';
import { redisConfig } from './config.js';
// import library convert Word ke PDF, misalnya: libreoffice-convert

const db = await initDb();

const worker = new Worker('convert', async job => {
  const { id, filename } = job.data;
  const uploadPath = path.join('uploads', filename);
  const outputPath = path.join('pdf', filename + '.pdf');

  try {
    console.log('Mulai proses:', filename);

    await db.run('UPDATE uploads SET status = ?, updated_at = ? WHERE id = ?', [
      'processing',
      new Date().toISOString(),
      id
    ]);

    // Contoh proses konversi (palsu dulu)
    // TODO: pakai library beneran
    fs.copyFileSync(uploadPath, outputPath);

    await db.run('UPDATE uploads SET status = ?, updated_at = ? WHERE id = ?', [
      'done',
      new Date().toISOString(),
      id
    ]);

    console.log('Selesai:', filename);
  } catch (err) {
    console.error('Gagal:', err);

    await db.run('UPDATE uploads SET status = ?, updated_at = ? WHERE id = ?', [
      'failed',
      new Date().toISOString(),
      id
    ]);
  }
}, {
  connection: redisConfig
});

worker.on('completed', job => {
  console.log(`Job selesai: ${job.id}`);
});

worker.on('failed', (job, err) => {
  console.log(`Job gagal: ${job?.id}`, err);
});
