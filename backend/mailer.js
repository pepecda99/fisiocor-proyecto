import nodemailer from "nodemailer";
import { config } from 'dotenv';
import path from 'path';

config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
       user: process.env.EMAIL_USER,
       pass: process.env.EMAIL_PASS,
    },
    secure: true,
    port: 587
});

export const sendMail = async (to, subject, html) => {
    try {
        const info = await transporter.sendMail({
            from: `FisioCor <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
            attachments: [
                {
                    filename: 'logo.png',
                    path: path.join(process.cwd(), 'public/images/logo-compress.png'),
                    cid: 'logoFisioCor',
                    contentDisposition: 'inline',
                    contentType: 'image/png'
                }
            ]
        });
        console.log(`Correo enviado: ${info.messageId}`);
    } catch (error) {
        console.log(`Correo no enviado: ${error}`);
    }
}