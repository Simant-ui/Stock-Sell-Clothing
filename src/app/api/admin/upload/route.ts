import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { isAdminAuthenticated } from "@/lib/adminSession";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/uploads";

export const runtime = "nodejs";

async function uploadToCloudinary(file: File, cloudName: string, apiKey: string, apiSecret: string) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "stock-sell-clothing";
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(paramsToSign).digest("hex");

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", timestamp);
  body.append("folder", folder);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed");
  }
  return {
    url: data.secure_url as string,
    publicId: (data.public_id as string) || "",
  };
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment variables.",
      },
      { status: 500 }
    );
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    const urls: string[] = [];
    const assets: Array<{ url: string; publicId: string }> = [];
    const errors: string[] = [];

    // Validate each file on its own: valid ones are uploaded to Cloudinary, invalid ones are reported back.
    for (const file of files) {
      const ext = IMAGE_TYPES[file.type];
      if (!ext) {
        errors.push(`${file.name}: only JPG, PNG, WebP, GIF or AVIF images are allowed.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        errors.push(`${file.name} is larger than ${MAX_UPLOAD_LABEL}.`);
        continue;
      }
      try {
        const asset = await uploadToCloudinary(file, cloudName, apiKey, apiSecret);
        urls.push(asset.url);
        assets.push(asset);
      } catch (err: any) {
        errors.push(`${file.name}: ${err?.message || "upload failed"}`);
      }
    }

    return NextResponse.json({ urls, assets, errors });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Upload failed" }, { status: 500 });
  }
}
