import { requireAdmin } from "@/lib/server/auth/rbac";
import { handleApiError, jsonOk } from "@/lib/server/http";
import { ValidationError } from "@/lib/server/errors";
import { globalAdminSearch } from "@/lib/server/services/dashboard.service";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").slice(0, 64);
    if (q.trim().length === 1) {
      throw new ValidationError("Keep typing — search needs at least 2 characters.");
    }
    // Authorization: resource types are filtered by the caller's granular
    // permissions (orders.read / products.read / customers.read /
    // enquiries.manage) inside the service.
    const results = await globalAdminSearch(admin, q);
    return jsonOk(results);
  } catch (error) {
    return handleApiError(error);
  }
}
