"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { contactSchema, limits } from "@/lib/validations/contact";

const fields = ["name", "email", "subject", "message"] as const;
type Errors = Partial<Record<string, string>>;

export function ContactForm({ email, submitLabel }: { email: string; submitLabel: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");

  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const result = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    setNotice("");
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      form.querySelector<HTMLElement>('[name="' + fields.find(f => next[f]) + '"]')?.focus();
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result.data),
      });
      if (response.status === 429) {
        setNotice("Too many messages. Please wait ten minutes before trying again.");
      } else if (response.ok && (await response.json()).success) {
        form.reset();
        setNotice("Thank you. Your message has been sent.");
      } else {
        setNotice("Unable to send. Please email " + email + " directly.");
      }
    } catch {
      setNotice("Could not confirm delivery. Please check your connection or email " + email + ".");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} onInput={() => { setNotice(""); }} noValidate className="panel grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
      {fields.map(field => {
        const options = {
          readOnly: pending, id: field, name: field, maxLength: limits[field], required: field !== "subject",
          "aria-invalid": Boolean(errors[field]), "aria-describedby": errors[field] ? field + "-error" : undefined,
        };
        return (
          <div key={field} className={field === "subject" || field === "message" ? "sm:col-span-2" : ""}>
            <label htmlFor={field}>
              {field[0].toUpperCase() + field.slice(1)}{field === "subject" && " (optional)"}
            </label>
            {field === "message" ? <textarea {...options} rows={5} /> :
              <input {...options} type={field === "email" ? "email" : "text"} autoComplete={field === "subject" ? "off" : field} />}
            {errors[field] && <p role="alert" id={field+"-error"} className="mt-2 text-sm text-rose-300">{errors[field]}</p>}
          </div>
        );
      })}
      <div className="sm:col-span-2">
        <input type="hidden" name="website" defaultValue="" />
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? "Sending…" : submitLabel} <Send size={17} aria-hidden />
        </button>
        <p role="status" className="muted text-sm">{notice && <span className="mt-4 block">{notice}</span>}</p>
      </div>
    </form>
  );
}
