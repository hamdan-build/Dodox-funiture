import { requireAdmin } from "@/lib/server/auth/rbac";
import { handleApiError, jsonOk } from "@/lib/server/http";
import { getDashboardOverview } from "@/lib/server/services/dashboard.service";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    // Authorization: dashboard sections are scoped to the caller's
    // granular permissions inside the service (orders.read, customers.read,
    // products.read, inventory.manage, enquiries.manage).
    const data = await getDashboardOverview(admin);
    return jsonOk(data);
  } catch (error) {
    return handleApiError(error);
  }
}
