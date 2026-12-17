const bcrypt = require('bcrypt');

// Script to hash a password
const password = 'Admin1234!'; // CHANGE THIS to your desired password

async function hashPassword() {
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log('=====================================');
  console.log('Original password:', password);
  console.log('Hashed password:', hashedPassword);
  console.log('=====================================');
  console.log('Copy the hashed password and paste it in Prisma Studio');
}

hashPassword();
