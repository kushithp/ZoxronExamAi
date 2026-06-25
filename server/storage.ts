import fs from "fs";
import path from "path";
import crypto from "crypto";

const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");

export class StorageService {
  private static ensureUploadsDir() {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  }

  /**
   * Save an uploaded file from a base64 string
   */
  public static saveFile(base64Data: string, originalName: string, mimeType: string): string {
    this.ensureUploadsDir();

    // Strip out base64 headers if present
    const cleanBase64 = base64Data.replace(/^data:.*?;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");

    // Generate unique file name to prevent collision
    const ext = path.extname(originalName) || this.getExtensionFromMime(mimeType);
    const uniqueName = `${crypto.randomUUID()}${ext}`;
    const filePath = path.join(UPLOADS_DIR, uniqueName);

    fs.writeFileSync(filePath, buffer);

    // Return the server-relative asset path
    return `/uploads/${uniqueName}`;
  }

  /**
   * Delete a file from disk
   */
  public static deleteFile(fileUrl: string) {
    if (!fileUrl.startsWith("/uploads/")) return;
    
    const fileName = fileUrl.replace("/uploads/", "");
    const filePath = path.join(UPLOADS_DIR, fileName);
    
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error("Failed to delete local storage file:", err);
      }
    }
  }

  /**
   * Helper to retrieve a file buffer
   */
  public static getFileBuffer(fileUrl: string): Buffer | null {
    if (!fileUrl.startsWith("/uploads/")) return null;
    
    const fileName = fileUrl.replace("/uploads/", "");
    const filePath = path.join(UPLOADS_DIR, fileName);
    
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath);
    }
    return null;
  }

  private static getExtensionFromMime(mimeType: string): string {
    switch (mimeType) {
      case "application/pdf": return ".pdf";
      case "image/png": return ".png";
      case "image/jpeg": return ".jpg";
      case "image/webp": return ".webp";
      default: return ".dat";
    }
  }
}
