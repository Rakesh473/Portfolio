import { z } from "zod";

export const limits = { name: 100, email: 254, subject: 150, message: 5000 };
export const contactSchema = z.strictObject({
  website: z.string().max(200).optional(),
  name: z.string().trim().min(2, "Enter your name (at least 2 characters).").max(limits.name).regex(/^[^\r\n]+$/, "Use one line for your name."),
  email: z.string().trim().max(limits.email).pipe(z.email("Enter a valid email address.")),
  subject: z.string().trim().max(limits.subject).regex(/^[^\r\n]*$/).optional(),
  message: z.string().trim().min(10, "Please enter at least 10 characters.").max(limits.message),
});

export type Contact = z.infer<typeof contactSchema>;
