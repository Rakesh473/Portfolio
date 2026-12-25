import { neutral } from "../config/chip";
import { chipDefaults } from "../config/chip";
import { original } from "../config/appearance";
import { appearanceStyle } from "../lib/appearance";
import { layoutFor, visibleSections } from "../config/navigation";
import nodemailer from "nodemailer";
import { test } from "node:test";
import assert from "node:assert/strict";
import { site } from "../config/site";
import { siteSchema } from "../lib/validations/site";
import { localOnly, derive, matches, signedIn, startSession } from "../lib/server/owner";
import { contactSchema } from "../lib/validations/contact";

test("initial portfolio content is editable without changes", () => {
  assert.deepEqual(siteSchema.parse(site), site);
});

test("editor rejects script links, traversal and malformed input", () => {
  for (const demo of ["javascript:alert(1)", "//someone.example", "file:///tmp/image"]) {
    assert.equal(siteSchema.safeParse({ ...site, projects: [{ ...site.projects[0], demo }] }).success, false);
  }
  assert.equal(siteSchema.safeParse({ ...site, resumes: [{ label: "CV", href: "/media/../private.pdf" }] }).success, false);
  assert.equal(siteSchema.safeParse({ ...site, email: "wrong" }).success, false);
  assert.equal(siteSchema.safeParse({ ...site, skills: [{ category: "ECE", items: [] }] }).success, false);
});

import { sendContact } from "../lib/server/mail";

test("contact sends to the owner with visitor reply-to and preserves text", async t => {
  const sender = { name: "A & B", email: "hr+team@example.org", subject: "R&D #1? + ECE", message: "A test message\n&bcc=unwanted@example.org" };
  const data = contactSchema.parse(sender);
  t.mock.method(nodemailer, "createTransport", (options: {auth: {pass: string}; secure: boolean}) => ({
    async sendMail(payload: Record<string, string>) {
      assert.equal(options.auth.pass, "test");
      assert.equal(options.secure, true);
      assert.deepEqual(payload.to, [site.email]);
      assert.equal(payload.replyTo, sender.email);
      assert.ok(payload.subject.includes(sender.subject));
      assert.ok(payload.text.includes(sender.message));
      assert.equal(payload.bcc, undefined);
      return { accepted: [site.email] };
    },
  }));
  assert.equal(await sendContact(data, site.email, site.email, "te st"), true);
  assert.equal(contactSchema.safeParse({ ...sender, to: "other@example.org" }).success, false);
  assert.equal(contactSchema.safeParse({ ...sender, subject: "hello\nbcc:test" }).success, false);
  assert.equal(contactSchema.safeParse({ ...sender, message: "" }).success, false);
});

test("only loopback hosts are eligible for owner access", () => {
  assert.equal(localOnly("example.com"), false);
  assert.equal(localOnly("localhost.example.org"), false);
  assert.equal(localOnly("127.0.0.1:3000"), !process.env.VERCEL);
});

test("password verification, session rotation and expiry", async () => {
  const account = await derive("only a test fixture");
  assert.equal(await matches(account, "wrong"), false);
  assert.equal(await matches(account, "only a test fixture"), true);
  assert.equal(signedIn(account), false);
  const token = startSession(account);
  assert.equal(signedIn(account, token), true);
  assert.equal(signedIn(account, startSession(account)), true);
  assert.equal(signedIn(account, token), false);
  const expired = startSession(account);
  account.session!.expires = Date.now() - 1;
  assert.equal(signedIn(account, expired), false);
});

test("layout preserves order, skips hidden and empty sections and rejects duplicates", () => {
  const layout = layoutFor(site).reverse();
  layout.find(row => row.key === "contact")!.visible = false;
  const edited = siteSchema.parse({ ...site, layout, skills: [] });
  assert.deepEqual(visibleSections(edited), ["certifications","achievements","experience","projects","education","about","hero"]);
  assert.equal(siteSchema.safeParse({ ...site, layout: layout.map(() => layout[0]) }).success, false);
});

test("custom sections retain their anchors and visibility", () => {
  const row = { key: "custom-" + crypto.randomUUID(), visible: true, name: "Research", heading: "", content: "Research notes" };
  const layout = [...layoutFor(site), row];
  assert.equal(visibleSections(siteSchema.parse({ ...site, layout })).at(-1), row.key);
  row.visible = false;
  assert.ok(!visibleSections(siteSchema.parse({ ...site, layout })).includes(row.key));
  assert.equal(siteSchema.safeParse({ ...site, layout: [...layout, row] }).success, false);
  row.content = "";
  assert.equal(siteSchema.safeParse({ ...site, layout }).success, false);
});

test("all built-in layouts preserve the original section data", () => {
  for (const style of ["cards","text","timeline","original"]) {
    const input = { ...site, layout: layoutFor(site).map(row => ({ ...row, style })) };
    assert.deepEqual(siteSchema.parse(input), input);
  }
});

test("appearance settings round trip and reject unsafe CSS and invalid sizes", () => {
  const appearance = { ...original, titleSize: 110, dark: { ...original.dark, accent: "#34abcd" } };
  const parsed = siteSchema.parse({ ...site, appearance });
  assert.deepEqual(parsed.appearance, appearance);
  assert.ok(JSON.stringify(appearanceStyle(parsed.appearance)).includes("#34abcd"));
  for (const invalid of [{ bodyFont: "url(test)" }, { heroSize: 500 }, { dark: { ...original.dark, ink: "red;" } }]) {
    assert.equal(siteSchema.safeParse({ ...site, appearance: { ...appearance, ...invalid } }).success, false);
  }
});

test("chip customization preserves the profile and validates colors, motion and text", () => {
  const chip = { ...chipDefaults, text:"ECE", glow:"#37ddff", speed:150, continuous:true };
  const parsed = siteSchema.parse({ ...site, chip });
  assert.deepEqual(parsed.chip, chip);
  assert.equal(parsed.initials, site.initials);
  for (const patch of [{ face: "url(test)" }, { speed: 0 }, { brightness: 201 }, { text: "x".repeat(13) }]) {
    assert.equal(siteSchema.safeParse({ ...site, chip: { ...chip, ...patch } }).success, false);
  }
});

test("desktop and mobile chip placements are independent, bounded and optional", () => {
  const chipPlacement = { desktop: { ...neutral, size: 110, rotation: 30 }, mobile: { ...neutral, x: -10, yaw: 15 } };
  assert.deepEqual(siteSchema.parse({ ...site, chipPlacement }).chipPlacement, chipPlacement);
  assert.equal(siteSchema.parse(site).chipPlacement, undefined);
  for (const invalid of [{ rotation: 181 }, { x: 50 }, { size: 0 }, { pitch: -90 }]) {
    assert.equal(siteSchema.safeParse({ ...site, chipPlacement: { ...chipPlacement, mobile: { ...neutral, ...invalid } } }).success, false);
  }
});

test("hero text and button overrides are independent of theme and chip", () => {
  const desktop = { name: { size: 90, x: 12, y: 4 } };
  const mobile = { projects: { size: 105, x: -5, y: 6 } };
  const heroSettings = { desktop, mobile };
  assert.deepEqual(siteSchema.parse({ ...site, heroSettings }), { ...site, heroSettings });
  assert.equal(siteSchema.safeParse({ ...site, heroSettings: { desktop, mobile: { intro: { size: 100, x: 50, y: 0 } } } }).success, false);
});
