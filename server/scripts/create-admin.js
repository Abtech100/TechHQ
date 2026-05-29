const mongoose = require('mongoose');
const readline = require('node:readline/promises');
const { stdin: input, stdout: output } = require('node:process');
const Admin = require('../models/admin');
const { buildOtpAuthUrl, generateBase32Secret } = require('../utils/mfa');

require('dotenv').config();

const rl = readline.createInterface({ input, output });

const ask = async (label, fallback = '') => {
  const value = await rl.question(fallback ? `${label} (${fallback}): ` : `${label}: `);
  return value.trim() || fallback;
};

const main = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/techhq';
  await mongoose.connect(uri, { retryWrites: true, w: 'majority' });

  const name = await ask('Admin name', 'Tech HQ Admin');
  const email = (await ask('Admin email')).toLowerCase();
  const password = await ask('Admin password');

  if (!email || !password) {
    throw new Error('Admin email and password are required.');
  }

  let admin = await Admin.findOne({ email });
  const mfaSecret = generateBase32Secret();

  if (admin) {
    admin.name = name;
    admin.password = password;
    admin.mfaEnabled = true;
    admin.mfaSecret = mfaSecret;
  } else {
    admin = new Admin({ name, email, password, role: 'admin', mfaEnabled: true, mfaSecret });
  }

  await admin.save();

  console.log(`Admin ready: ${admin.email}`);
  console.log('');
  console.log('MFA is enabled for this admin.');
  console.log('Add this setup key to Google Authenticator, Microsoft Authenticator, Authy, or 1Password:');
  console.log(mfaSecret);
  console.log('');
  console.log('Authenticator URI:');
  console.log(buildOtpAuthUrl({ account: email, secret: mfaSecret }));
};

main()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await mongoose.connection.close();
  });
