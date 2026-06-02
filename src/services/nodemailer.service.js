import nodemailer from 'nodemailer';
import otpGen from 'otp-generator';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const otpTemplatePath = path.resolve(__dirname, '../template/otpEmail.html');

const transporter = nodemailer.createTransport({
  service : "gmail",
  auth : {
    user : process.env.EMAIL,
    pass : process.env.EMAIL_PASS,
  }
});

async function sendOTP(email) {
  let otp = otpGen.generate(6, {
    upperCaseAlphabets : false,
    lowerCaseAlphabets : false,
    specialChars : false,
  });
  
  const mail = {
    from : process.env.EMAIL,
    to : email,
    subject : 'OTP Verification',
    html : fs.readFileSync(otpTemplatePath, 'utf8').replace('${otp}', otp)
  }
  console.log(transporter.options);
  await transporter.sendMail(mail);
  return otp;
}

export default sendOTP;
