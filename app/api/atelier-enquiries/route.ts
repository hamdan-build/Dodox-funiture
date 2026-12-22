import { z } from "zod";
import { ValidationError } from "@/lib/server/errors";
import {
  getHashedClientIp,
  handleApiError,
  jsonCreated,
  parseJsonBody,
} from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/security/rate-limit";
import { verifyTurnstileIfConfigured } from "@/lib/server/security/turnstile";
import { submitAtelierEnquiry } from "@/lib/server/services/enquiry.service";
import {
  MAX_PUBLIC_UPLOAD_BYTES,
  uploadImageToR2,
} from "@/lib/server/storage/r2";

/** Maximum reference images accepted with one enquiry. */
const MAX_REFERENCE_IMAGES = 3;

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(7).max(32),
  furnitureType: z.string().trim().min(1).max(120),
  dimensions: z.string().trim().min(2).max(160),
  materials: z.string().trim().min(1).max(120),
  finish: z.string().trim().min(1).max(120),
  budget: z.string().trim().min(1).max(120),
  description: z.string().trim().min(20).max(3000),
  contactPreference: z.enum(["email", "phone", "whatsapp"]),
  referenceImages: z.array(z.string().max(400)).max(4).optional(),
  turnstileToken: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const ipHash = await getHashedClientIp(request);
    await enforceRateLimit({
      namespace: "atelier_enquiry",
      identifier: ipHash,
      limit: 6,
      windowSeconds: 900,
    });

    const contentType = request.headers.get("content-type") ?? "";
    let body: z.infer<typeof schema>;

    if (contentType.includes("multipart/form-data")) {
      // Single-request submission: the Turnstile token is verified FIRST and
      // reference images are uploaded ONLY after verification passes — no
      // file ever reaches storage without a verified enquiry submission.
      const form = await request.formData();
      const token = form.get("turnstileToken");
      await verifyTurnstileIfConfigured(
        request,
        typeof token === "string" ? token : undefined,
      );

      const files = form
        .getAll("files")
        .filter((entry): entry is File => entry instanceof File);
      if (files.length > MAX_REFERENCE_IMAGES) {
        throw new ValidationError("Attach up to 3 reference images.");
      }
      const referenceImages: string[] = [];
      for (const file of files) {
        const asset = await uploadImageToR2({
          file,
          folder: "atelier-references",
          altText: "Atelier client reference photo",
          maxBytes: MAX_PUBLIC_UPLOAD_BYTES,
        });
        referenceImages.push(asset.publicUrl);
      }

      body = schema.parse({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        furnitureType: form.get("furnitureType"),
        dimensions: form.get("dimensions"),
        materials: form.get("materials"),
        finish: form.get("finish"),
        budget: form.get("budget"),
        description: form.get("description"),
        contactPreference: form.get("contactPreference"),
        referenceImages,
        turnstileToken: typeof token === "string" ? token : null,
      });
    } else {
      // JSON path (API clients and existing tests).
      body = await parseJsonBody(request, schema);
      await verifyTurnstileIfConfigured(request, body.turnstileToken);
    }

    const result = await submitAtelierEnquiry({
      ...body,
      ipHash,
    });

    return jsonCreated(result);
  } catch (error) {
    return handleApiError(error);
  }
}
