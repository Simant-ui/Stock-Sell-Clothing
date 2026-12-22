"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/uploadLimits";

export interface UploadResult {
  urls: string[];
  /** Per-file problems (too large, wrong type); the other files are still uploaded. */
  errors: string[];
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

/** Validates each file (type + max size) before upload, then uploads only the valid ones. */
export async function uploadImages(files: File[]): Promise<UploadResult> {
  const errors: string[] = [];
  const valid: File[] = [];
  for (const f of files) {
    if (!ALLOWED_TYPES.includes(f.type)) {
      errors.push(`${f.name}: only JPG, PNG, WebP, GIF or AVIF images are allowed.`);
    } else if (f.size > MAX_UPLOAD_BYTES) {
      errors.push(`${f.name} is ${(f.size / 1024 / 1024).toFixed(2)}MB. Max size is ${MAX_UPLOAD_LABEL} per image.`);
    } else {
      valid.push(f);
    }
  }
  if (valid.length === 0) return { urls: [], errors };

  const body = new FormData();
  valid.forEach((f) => body.append("files", f));
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return { urls: data.urls as string[], errors: [...errors, ...((data.errors as string[]) || [])] };
}

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

/** Single-image field: preview + upload/change/remove. */
export function ImageUploader({ value, onChange, label = "Image" }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { urls, errors } = await uploadImages([file]);
      if (urls[0]) onChange(urls[0]);
      if (errors.length) setError(errors.join(" "));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="w-20 h-24 rounded-xl border border-[#E5E5E5] bg-[#F8F5F0]/40 overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImagePlus className="w-6 h-6 text-[#A89B8C]" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-[#F8F5F0] hover:bg-[#E8DED2] text-[#111111] border border-[#E5E5E5] text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {uploading ? "Uploading..." : value ? `Change ${label}` : `Upload ${label}`}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <p className="text-[11px] text-stone-400">Max {MAX_UPLOAD_LABEL} per image. JPG, PNG, WebP, GIF or AVIF.</p>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
