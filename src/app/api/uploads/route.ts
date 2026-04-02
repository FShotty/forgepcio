import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

const UPLOADS_DIR = join(process.cwd(), "public", "uploads");
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (files.length === 0) {
      return Response.json({ error: "No files provided." }, { status: 400 });
    }
    if (files.length > 5) {
      return Response.json({ error: "Maximum 5 images per upload." }, { status: 400 });
    }

    await mkdir(UPLOADS_DIR, { recursive: true });
    const urls: string[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return Response.json({ error: `Invalid file type: ${file.type}. Use JPEG, PNG, WebP, or GIF.` }, { status: 400 });
      }
      if (file.size > MAX_SIZE) {
        return Response.json({ error: `File "${file.name}" exceeds 5 MB limit.` }, { status: 400 });
      }

      const ext = file.name.split(".").pop() ?? "jpg";
      const filename = `${randomUUID()}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(join(UPLOADS_DIR, filename), buffer);
      urls.push(`/uploads/${filename}`);
    }

    return Response.json({ data: { urls } }, { status: 201 });
  } catch (err) {
    console.error("[api/uploads]", err);
    return Response.json({ error: "Upload failed." }, { status: 500 });
  }
}
