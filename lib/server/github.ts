import { mediaName } from "../validations/site";
import { mediaPaths } from "../portfolio-media";
import type { Site } from "../../types/site";

const repo = "https://api.github.com/repos/Rakesh473/Portfolio";
type Entry = { path: string; type: string; mode: string; sha: string };
type Change = { path: string; mode: "100644"; type: "blob" } &
  ({ sha: string | null } | { content: string });

// Only the authenticated save handler supplies data, never an arbitrary Git path.
export async function commitPortfolio(
  site: Site, token: string, readMedia: (name: string) => Promise<Buffer>,
  isCurrent: () => Promise<boolean>, send: typeof fetch = fetch,
) {
  const signal = AbortSignal.timeout(30000);
  async function api<T>(path: string, body?: object, method = body ? "POST" : "GET"): Promise<T> {
    const response = await send(repo + path, {
      method, signal, cache: "no-store", redirect: "error",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json",
        "Content-Type": "application/json", "User-Agent": "portfolio-editor" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw Error("GitHub HTTP " + response.status);
    return response.json();
  }

  const files = new Set(mediaPaths(site).map(path => path.slice(7)));
  for (const name of files) if (!mediaName.test(name)) throw Error("Invalid media name");
  const head = await api<{sha: string; tree: {sha: string}}>("/git/commits/" +
    (await api<{object: {sha: string}}>("/git/ref/heads/main")).object.sha);
  const base = head.tree.sha;
  const tree = await api<{tree: Entry[]; truncated: boolean}>("/git/trees/" + base + "?recursive=1");
  if (tree.truncated) throw Error("Incomplete Git tree");
  const existing = new Set<string>();
  const changes: Change[] = [{ path: "content/site.json", type: "blob", mode: "100644",
    content: JSON.stringify(site, null, 2) + "\n" }];
  const prefix = "content/media/";
  for (const item of tree.tree) {
    if (!item.path.startsWith(prefix) || item.type !== "blob") continue;
    const name = item.path.slice(prefix.length);
    if (!mediaName.test(name)) continue;
    existing.add(name);
    if (!files.has(name)) changes.push({ path: item.path, type: "blob", mode: "100644", sha: null });
  }
  // Upload names are immutable UUIDs. Backfill missing files after an interrupted sync.
  for (const name of files) {
    if (existing.has(name)) continue;
    const bytes = await readMedia(name);
    const blob = await api<{sha: string}>("/git/blobs", {
      content: bytes.toString("base64"), encoding: "base64",
    });
    changes.push({ path: prefix + name, type: "blob", mode: "100644", sha: blob.sha });
  }
  const next = await api<{sha: string}>("/git/trees", { base_tree: base, tree: changes });
  if (!await isCurrent()) throw Error("Newer save");
  if (next.sha === base) return;
  const commit = await api<{sha: string}>("/git/commits", {
    message: "Update portfolio content from the admin panel\n\n[skip ci]",
    tree: next.sha, parents: [head.sha],
  });
  // Never overwrite a concurrent push. A retry builds on the new head.
  await api("/git/refs/heads/main", { sha: commit.sha, force: false }, "PATCH");
}
