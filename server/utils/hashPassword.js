import bcrypt from 'bcryptjs';

const plainPassword = 'admin123';
const hash = await bcrypt.hash(plainPassword, 10);

console.log(hash);