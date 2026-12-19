import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { extractRequestMeta, requireAuth } from "@/lib/server/auth";
import { recordMediaUpload, writeAuditLog } from "@/lib/server/repositories";

const ALLOWED_FOLDERS = new Set(["hero", "partners", "division-sliders", "products", "services", "media", "profiles"]);

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ("response" in auth) return auth.response;

  const meta = extractRequestMeta(req);

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = String(formData.get("folder") || "media")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "media";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided for upload." },
        { status: 400 }
      );
    }

    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml",
      "image/avif",
      "application/pdf",
    ];
    const isValid =
      validTypes.includes(file.type) ||
      /\.(jpg|jpeg|png|webp|gif|svg|avif|pdf)$/i.test(file.name);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Unsupported file type." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
    const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : file.type === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .toLowerCase()
      .slice(0, 60);

    const uniqueFilename = `${Date.now()}_${baseName}${ext}`;
    const isPdf = file.type === "application/pdf" || ext === ".pdf";
    const uploadDir = isPdf
      ? path.join(process.cwd(), "public", "profiles")
      : path.join(process.cwd(), "public", "images", "uploads", folder);

    await mkdir(uploadDir, { recursive: true });
    const fullPath = path.join(uploadDir, uniqueFilename);
    await writeFile(fullPath, buffer);

    const downloadUrl = isPdf
      ? `/profiles/${uniqueFilename}`
      : `/images/uploads/${folder}/${uniqueFilename}`;

    const mediaId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    recordMediaUpload({
      id: mediaId,
      fileName: uniqueFilename,
      filePath: fullPath,
      downloadUrl,
      folder,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: buffer.length,
      createdBy: auth.user.email,
    });

    writeAuditLog({
      user: auth.user,
      action: "UPLOAD",
      entityType: "media",
      entityId: mediaId,
      summary: `Uploaded media file "${uniqueFilename}" (${Math.round(buffer.length / 1024)} KB) to ${folder}.`,
      details: { downloadUrl, folder, sizeBytes: buffer.length, mimeType: file.type },
      meta,
    });

    return NextResponse.json({
      success: true,
      mediaId,
      downloadUrl,
      storagePath: downloadUrl,
      filename: uniqueFilename,
      sizeBytes: buffer.length,
      format: file.type,
    });
  } catch (error: any) {
    console.error("Media upload API error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to upload media." },
      { status: 500 }
    );
  }
}
