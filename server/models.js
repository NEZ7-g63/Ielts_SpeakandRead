import mongoose from 'mongoose';

const user = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

/* Tiến độ học của một người. Lưu nguyên chuỗi JSON vì tên khoá có dấu chấm (ielts.draft…). */
const progress = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  data: { type: String, required: true }
}, { timestamps: true });

export const User = mongoose.model('User', user);
export const Progress = mongoose.model('Progress', progress);
