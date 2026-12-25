import mongoose from 'mongoose';
import { mkdirSync } from 'node:fs';

/* Có MONGODB_URI (MongoDB Atlas) thì dùng. Trên máy mà chưa có thì tự chạy một MongoDB cục bộ,
   dữ liệu nằm trong server/.data nên tắt đi bật lại vẫn còn. */
export async function connect({ uri, dataDir, production }) {
  let local = null;
  if (!uri) {
    if (production) throw new Error('Thiếu biến môi trường MONGODB_URI.');
    const { MongoMemoryServer } = await import('mongodb-memory-server-core');
    mkdirSync(dataDir, { recursive: true });
    local = await MongoMemoryServer.create({ instance: { dbPath: dataDir, storageEngine: 'wiredTiger' } });
    uri = local.getUri('ielts');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  await mongoose.syncIndexes();
  return async () => {
    await mongoose.disconnect();
    if (local) await local.stop({ doCleanup: false });
  };
}
