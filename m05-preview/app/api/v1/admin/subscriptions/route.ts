import { apiError, apiOk } from "@/lib/api";
import { assertSuperAdmin, requireSession } from "@/lib/api-auth";
import {
  listSubscriptionRows,
  listTransactionRows,
} from "@/services/admin.service";

export async function GET() {
  try {
    const session = await requireSession();
    assertSuperAdmin(session);

    return apiOk({
      subscriptions: listSubscriptionRows(),
      transactions: listTransactionRows(),
    });
  } catch (error) {
    return apiError(error);
  }
}
