import { test } from "node:test";
import assert from "node:assert/strict";
import { site } from "../config/site";
import { commitPortfolio } from "../lib/server/github";

const pdf = "a".repeat(36) + ".pdf";
const jpg = "b".repeat(36) + ".jpg";
const removed = "c".repeat(36) + ".png";
const profile = { ...site, resumes: [{ label: "CV", href: "/media/" + pdf }],
  projects: [{ ...site.projects[0], image: "/media/" + jpg }] };

function mock(unchanged = false, conflict = false) {
  const writes: Record<string, unknown> = {};
  const send: typeof fetch = async (url, options) => {
    const path = String(url).split("https://api.github.com/repos/Rakesh473/Portfolio/git/")[1];
    assert.ok(path);
    assert.equal(options?.redirect, "error");
    if (options?.body) writes[path] = JSON.parse(String(options.body));
    switch (path) {
      case "ref/heads/main": return Response.json({ object: { sha: "head" } });
      case "commits/head": return Response.json({ sha: "head", tree: { sha: "base" } });
      case "trees/base?recursive=1": return Response.json({ tree: [
        ...[jpg, removed, "keep.txt"].map(name => ({ path: "content/media/" + name, type: "blob" })),
        { path: "app/page.tsx", type: "blob" },
      ] });
      case "blobs": return Response.json({ sha: "upload" });
      case "trees": return Response.json({ sha: unchanged ? "base" : "new" });
      case "commits": return Response.json({ sha: "commit" });
      case "refs/heads/main":
        assert.equal(options?.method, "PATCH");
        return Response.json({}, { status: conflict ? 409 : 200 });
      default: throw Error("Unexpected GitHub request");
    }
  };
  return { send, writes };
}

const media = async (name: string) => {
  assert.equal(name, pdf);
  return Buffer.from("PDF");
};

test("sync commits public data and missing media together without forcing a push", async () => {
  const { send, writes } = mock();
  await commitPortfolio(profile, "test-token", media, async () => true, send);
  assert.deepEqual(writes.blobs, { content: "UERG", encoding: "base64" });
  assert.deepEqual(writes.trees, { base_tree: "base", tree: [
    { path: "content/site.json", mode: "100644", type: "blob", content: JSON.stringify(profile, null, 2) + "\n" },
    { path: "content/media/" + removed, type: "blob", mode: "100644", sha: null },
    { path: "content/media/" + pdf, type: "blob", mode: "100644", sha: "upload" },
  ] });
  assert.match(JSON.stringify(writes.commits), /\[skip ci\]/);
  assert.deepEqual(writes["refs/heads/main"], { sha: "commit", force: false });
  assert.ok(!JSON.stringify(writes).includes("test-token"));
});

test("sync skips duplicate commits and stops stale saves", async () => {
  const same = mock(true);
  await commitPortfolio(profile, "token", media, async () => true, same.send);
  assert.ok(!same.writes.commits);
  const stale = mock();
  await assert.rejects(commitPortfolio(profile, "token", media, async () => false, stale.send), /Newer save/);
  assert.ok(!stale.writes.commits);
});

test("sync rejects unsafe paths and reports concurrent pushes", async () => {
  const { send } = mock(false, true);
  await assert.rejects(commitPortfolio(profile, "token", media, async () => true, send), /HTTP 409/);
  const bad = { ...profile, resumes: [{ label: "CV", href: "/media/../../.env.local" }] };
  await assert.rejects(commitPortfolio(bad, "token", media, async () => true, send), /Invalid media/);
});
