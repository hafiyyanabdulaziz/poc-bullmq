import { Queue, Worker } from 'bullmq';
import { redisConfig } from './config.js';

const queueName = 'my-queue';

const myQueue = new Queue(queueName, { connection: redisConfig });

const worker = new Worker(
  queueName,
  async job => {
    console.log('Mengerjakan job:', job.name);
    console.log('Data job:', job.data);

    // Proses job di sini (generate PDF, kirim email, dll)
  },
  { connection: redisConfig }
);

worker.on('completed', job => {
  console.log(`Job selesai: ${job.id}`);
});

worker.on('failed', (job, err) => {
  console.log(`Job gagal: ${job?.id}`, err);
});

async function main() {
  try {
    await myQueue.add('generate-pdf', {
      userId: 123,
      fileName: 'invoice.pdf'
    });
    console.log('Job berhasil ditambahkan');
  } catch (error) {
    console.error('Gagal menambahkan job:', error);
  }
}

main();
