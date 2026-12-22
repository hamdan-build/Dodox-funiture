import { z } from "zod";
import { requireAdmin } from "@/lib/server/auth/rbac";
import { handleApiError, jsonOk, parseJsonBody } from "@/lib/server/http";
import {
  listAdminNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/server/services/audit.service";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    // Hybrid notification model: team-shared notifications
    // (recipient_user_id IS NULL) are visible to every staff member, while
    // personal notifications (recipient_user_id set) are only visible to
    // their recipient.
    const items = await listAdminNotifications(admin.id, 25);
    const unreadCount = items.filter((item) => !item.isRead).length;
    return jsonOk({ notifications: items, unreadCount });
  } catch (error) {
    return handleApiError(error);
  }
}

const patchSchema = z.object({
  id: z.string().optional(),
  markAll: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const body = await parseJsonBody(request, patchSchema);
    // Read-state changes are scoped to notifications this user can see, so
    // marking one user's notifications read never mutates another user's
    // personal notifications.
    if (body.markAll) {
      await markAllNotificationsRead(admin.id);
    } else if (body.id) {
      await markNotificationRead(body.id, admin.id);
    }
    return jsonOk({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
