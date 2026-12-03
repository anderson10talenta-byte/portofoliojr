import { mkdtemp, copyFile, mkdir, writeFile, symlink, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "node:http";

const root = fileURLToPath(new URL("../", import.meta.url));
export const owner = { email: "owner@example.test", password: "local-test-only-password" };
export const storage = "https://fixture.supabase.co/storage/v1/object/public/portfolio-uploads/";

// No production settings, data, credentials or database are used by these tests.
export async function startIsolatedServer({ production = false, configured = true } = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), "portfolio-access-test-"));
  await copyFile(path.join(root, "server.js"), path.join(dir, "server.mjs"));
  await symlink(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  await mkdir(path.join(dir, "data"));
  await writeFile(path.join(dir, "data/content.json"), JSON.stringify({
    settings: { siteTitle: "Test portfolio", heroTitle: "Test portfolio", adminEmail: owner.email, adminPassword: "" },
    categories: [], companies: [], projects: [],
    media: [
      { id: 1, title: "Test photo", type: "photo", category: "Photography", url: storage + "photo.jpg", thumbnailUrl: storage + "thumb.jpg", galleryUrls: [storage + "gallery.jpg"], featured: true },
      { id: 2, title: "Test video", type: "video", category: "Videography", url: storage + "video.mp4", thumbnailUrl: storage + "thumb.jpg", galleryUrls: [], featured: true },
      { id: 3, title: "External", type: "video", url: "https://example.test/video.mp4", galleryUrls: [] },
      { id: 4, title: "Invalid", type: "photo", url: "javascript:alert(1)", galleryUrls: [] },
    ],
  }));
  const env = {
    DATABASE_URL: "", POSTGRES_URL: "", VERCEL: "", NODE_ENV: production ? "production" : "test",
    ADMIN_EMAIL: owner.email, ADMIN_PASSWORD: configured ? owner.password : "", ADMIN_SESSION_HOURS: "2",
    SUPABASE_URL: "https://fixture.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "", SUPABASE_STORAGE_BUCKET: "portfolio-uploads",
    PUBLIC_DIR: path.join(root, "dist/public"),
  };
  const previous = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
  Object.assign(process.env, env);
  const { router } = await import(pathToFileURL(path.join(dir, "server.mjs")).href);
  const server = createServer(router);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    async close() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[key]; else process.env[key] = value;
      }
      await rm(dir, { recursive: true, force: true });
    },
  };
}
