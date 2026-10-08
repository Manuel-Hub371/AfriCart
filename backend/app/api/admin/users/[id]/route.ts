import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdminUser } from "@/lib/auth/authentication";
import { adminService } from "@/modules/admin/service";

// DELETE /api/admin/users/[id]
// Permanently deletes the user and everything that belongs to them (profile,
// store, products, orders, sessions, tokens, ...).
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const result = await adminService.deleteUser(id, admin);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Admin delete user error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to delete user" },
      { status: err?.status || 500 }
    );
  }
}