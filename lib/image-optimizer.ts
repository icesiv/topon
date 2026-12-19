import { getCurrentAdminLocation } from "./api-client";

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0
  format?: "image/webp" | "image/jpeg" | "image/png";
}

export interface OptimizedImageResult {
  blob: Blob;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
  compressionRatio: string;
  format: string;
}

export interface UploadMediaResult {
  downloadUrl: string;
  storagePath: string;
  mediaId: string;
  width: number;
  height: number;
  sizeBytes: number;
  format: string;
}

/**
 * Client-side image compression & WebP conversion via HTML5 Canvas
 */
export async function compressImage(
  file: File | Blob,
  options: CompressionOptions = {}
): Promise<OptimizedImageResult> {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.82,
    format = "image/webp",
  } = options;

  const originalSize = file.size;

  if ("type" in file && (file.type === "image/svg+xml" || file.type === "application/pdf")) {
    return {
      blob: file,
      width: 0,
      height: 0,
      originalSize,
      compressedSize: originalSize,
      compressionRatio: "1.00",
      format: file.type,
    };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let { width, height } = img;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Unable to obtain 2D canvas context"));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Canvas toBlob conversion failed"));
              return;
            }

            const compressedSize = blob.size;
            const ratio = ((compressedSize / originalSize) * 100).toFixed(1) + "%";

            resolve({
              blob,
              width,
              height,
              originalSize,
              compressedSize,
              compressionRatio: ratio,
              format,
            });
          },
          format,
          quality
        );
      };

      img.onerror = () => reject(new Error("Failed to load image for processing"));
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
  });
}

/**
 * Compress and upload media to local server storage (/api/admin/upload-media) and register in SQLite
 */
export async function uploadOptimizedMedia(
  file: File,
  folder: "hero" | "partners" | "products" | "services" | "media" | "profiles" | string = "media",
  compressionOptions?: CompressionOptions,
  _uploaderEmail?: string
): Promise<{ success: boolean; result?: UploadMediaResult; error?: string }> {
  try {
    const optimized = await compressImage(file, compressionOptions);

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isSvg = file.type === "image/svg+xml" || optimized.format === "image/svg+xml";
    const ext = isPdf ? ".pdf" : isSvg ? ".svg" : optimized.format === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const uploadName = `${baseName}${ext}`;

    const formData = new FormData();
    formData.append("file", new File([optimized.blob], uploadName, { type: isPdf ? "application/pdf" : optimized.format }));
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload-media", {
      method: "POST",
      headers: {
        "x-admin-location": getCurrentAdminLocation(),
      },
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return { success: false, error: data.error || "Upload failed." };
    }

    return {
      success: true,
      result: {
        downloadUrl: data.downloadUrl,
        storagePath: data.storagePath || data.downloadUrl,
        mediaId: data.mediaId || "",
        width: optimized.width,
        height: optimized.height,
        sizeBytes: optimized.compressedSize,
        format: data.format || optimized.format,
      },
    };
  } catch (err: any) {
    console.error("Failed to compress and upload media:", err);
    return { success: false, error: err?.message || "Upload failed" };
  }
}

/**
 * Dedicated PDF document upload helper backed by /api/admin/upload-pdf + SQLite media registry
 */
export async function uploadPdfDocument(
  file: File,
  _folder: string = "profiles",
  _uploaderEmail?: string
): Promise<{
  success: boolean;
  downloadUrl?: string;
  storagePath?: string;
  filename?: string;
  sizeBytes?: number;
  sizeFormatted?: string;
  error?: string;
}> {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return {
      success: false,
      error: "Only PDF documents (.pdf) are allowed.",
    };
  }

  const sizeBytes = file.size;
  const sizeFormatted =
    sizeBytes >= 1048576
      ? `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
      : `${(sizeBytes / 1024).toFixed(0)} KB`;

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/admin/upload-pdf", {
      method: "POST",
      headers: {
        "x-admin-location": getCurrentAdminLocation(),
      },
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Server upload failed");
    }

    return {
      success: true,
      downloadUrl: data.downloadUrl,
      storagePath: data.downloadUrl,
      filename: data.filename || file.name,
      sizeBytes: data.sizeBytes ?? sizeBytes,
      sizeFormatted: data.sizeFormatted || sizeFormatted,
    };
  } catch (apiErr: any) {
    console.error("PDF upload failed:", apiErr);
    return {
      success: false,
      error: apiErr?.message || "Failed to upload PDF document.",
    };
  }
}
