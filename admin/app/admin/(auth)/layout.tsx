import Link from "next/link";
import { ShoppingBag, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Administrator Gateway | AfriCart",
  description: "AfriCart administrator access gateway",
};

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-auth">
      <section className="admin-auth-brand-panel">
        <Link href="/" className="admin-auth-brand-logo">
          <span className="admin-auth-brand-icon"><ShoppingBag size={16} /></span>
          Afri<span>Cart</span>
        </Link>

        <div className="admin-auth-brand-content">
          <div className="admin-auth-eyebrow">ADMINISTRATION PORTAL</div>
          <h1>Manage your marketplace.<br /><span>With confidence.</span></h1>
          <p>
            Access the AfriCart administration workspace to oversee marketplace operations,
            manage sellers, monitor orders, and maintain a trusted shopping experience.
          </p>
          <div className="admin-auth-access-note">
            <ShieldCheck size={16} />
            <div>
              <strong>Restricted administrator access</strong>
              <small>This portal is exclusively for authorized AfriCart administrators. All access is subject to account verification and security controls.</small>
            </div>
          </div>
        </div>

        <div className="admin-auth-brand-footer">© 2026 AfriCart. All rights reserved.</div>
      </section>

      <section className="admin-auth-form-panel">
        <div className="admin-auth-mobile-logo">
          <span className="admin-auth-brand-icon"><ShoppingBag size={14} /></span>
          Afri<span>Cart</span>
        </div>
        <div className="admin-auth-container">{children}</div>
        <div className="admin-auth-security-footer"><ShieldCheck size={12} /> Protected administrator authentication</div>
      </section>
    </div>
  );
}
