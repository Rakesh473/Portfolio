import nodemailer from "nodemailer";
import type { Contact } from "../validations/contact";

export async function sendContact(data: Contact, to: string, user: string, password: string) {
  const smtp = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    auth: { user, pass: password.replace(/\s/g, "") },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  const result = await smtp.sendMail({
    from: { name: "Portfolio contact", address: user },
    to: [to], replyTo: data.email,
    subject: "[Portfolio] " + (data.subject || "Inquiry from " + data.name),
    text: ["Name: " + data.name, "Email: " + data.email, "", data.message].join("\n"),
  });
  return result.accepted.length > 0;
}
