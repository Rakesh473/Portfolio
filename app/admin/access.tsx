"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole } from "lucide-react";

export async function request(action: string, body = new FormData()) {
  const response = await fetch("/api/admin/" + action, { method: "POST", body, headers: { "X-Portfolio-Editor": "1" } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Unable to complete the request.");
  return result;
}

function Password({ name, label }: { name: string; label: string }) {
  const [shown, show] = useState(false);
  return <div>
    <label htmlFor={name}>{label}</label>
    <div className="relative">
      <input id={name} name={name} type={shown ? "text" : "password"} required maxLength={256}
        minLength={name === "password" ? 1 : 12} autoComplete={name === "password" ? "current-password" : "new-password"} />
      <button className="reveal" type="button" aria-label={(shown ? "Hide " : "Show ") + label.toLowerCase()}
        onClick={() => show(!shown)}>{shown ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
    </div>
  </div>;
}

export function AccessForm({ change = false, onSuccess }: { change?: boolean; onSuccess?: () => void }) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setNotice("");
    try {
      await request(change ? "password" : "login", new FormData(form));
      if (!change) {
        if ((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "change") window.location.hash = "password";
        else window.location.hash = "";
        return window.location.reload();
      }
      form.reset();
      onSuccess?.();
      setNotice("Password updated. Your previous password is no longer valid.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Please try again.");
    }
    setPending(false);
  }
  return <form method="post" onSubmit={submit} className="grid gap-5">
    {change ? <p className="muted text-sm">Use at least 12 characters for your new password.</p> :
      <div><label htmlFor="username">Username</label><input id="username" name="username" required autoComplete="username" /></div>}
    <Password name="password" label={change ? "Current password" : "Password"} />
    {change && <><Password name="next" label="New password"/><Password name="repeat" label="Confirm new password"/></>}
    {notice && <p role="status" className="accent text-sm">{notice}</p>}
    <button className="button primary" disabled={pending}>{pending ? "Please wait…" : change ? "Change password" : "Sign in"}
      {change ? <KeyRound size={17}/> : <ArrowRight size={17}/>}</button>
    {!change && <button disabled={pending} value="change" className="accent text-sm">Sign in to change password</button>}
  </form>;
}

export function SignIn({ name, initials }: { name: string; initials: string }) {
  return <main className="studio signin">
    <div className="login-card">
      <div className="flex items-center justify-between">
        <span className="brand">{initials}<i>.</i></span><span className="micro flex items-center gap-2"><LockKeyhole size={14}/>Owner access</span>
      </div>
      <h1>Portfolio editor</h1>
      <p className="muted mb-8">{name}</p>
      <AccessForm />
      <Link className="profile-link mt-8" href="/"><ArrowLeft size={15}/>Back to portfolio</Link>
    </div>
  </main>;
}
