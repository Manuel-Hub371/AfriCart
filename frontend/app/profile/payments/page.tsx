"use client";

import { useEffect, useState } from "react";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import { apiFetch } from "@/lib/api/client";

export default function PaymentsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [methods, setMethods] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const initialFormState = { provider: "", accountName: "", accountNumber: "", isDefault: false };
  const [formData, setFormData] = useState(initialFormState);

  async function loadPaymentMethods() {
    try {
      setIsLoading(true);
      setLoadError(null);
      setMethods([]);
      const res = await apiFetch("/api/payments");
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Failed to load payment methods"); }
      const data = await res.json();
      setMethods(Array.isArray(data) ? data : []);
    } catch (err: any) { setLoadError(err.message || "Failed to load payment methods"); }
    finally { setIsLoading(false); }
  }
  useEffect(() => { loadPaymentMethods(); }, []);

  const handleOpenAddForm = () => { setEditingId(null); setFormData(initialFormState); setError(null); setShowForm(true); };
  const handleOpenEditForm = (method: any) => {
    setEditingId(method.id);
    setFormData({ provider: method.provider || "", accountName: method.accountName || "", accountNumber: method.accountNumber || "", isDefault: Boolean(method.isDefault) });
    setError(null); setShowForm(true);
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSubmitting(true); setError(null);
    try {
      const url = editingId ? `/api/payments/${editingId}` : "/api/payments";
      const method = editingId ? "PATCH" : "POST";
      const res = await apiFetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || `Failed to ${editingId ? "update" : "add"} payment method`); }
      const data = await res.json();
      setMethods(Array.isArray(data) ? data : []); setShowForm(false); setEditingId(null); setFormData(initialFormState);
      setSuccessMessage(editingId ? "Mobile Money account updated!" : "New Mobile Money account added!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) { setError(err.message || "An error occurred"); }
    finally { setIsSubmitting(false); }
  };
  const handleSetDefault = async (id: string) => {
    try {
      setActionError(null);
      const res = await apiFetch(`/api/payments/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isDefault: true }) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Failed to update payment method"); }
      const data = await res.json();
      setMethods(Array.isArray(data) ? data : []); setSuccessMessage("Set as default payment method!"); setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) { setActionError(err.message || "Failed to update payment method"); }
  };
  const handleRemove = async (id: string) => {
    try {
      setActionError(null);
      const res = await apiFetch(`/api/payments/${id}`, { method: "DELETE" });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Failed to remove payment method"); }
      const data = await res.json();
      setMethods(Array.isArray(data) ? data : []); setSuccessMessage("Payment method removed!"); setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) { setActionError(err.message || "Failed to remove payment method"); }
  };

  return (
    <CustomerAccountShell title="Mobile Money Payment Profiles" subtitle={`Manage your saved Mobile Money accounts for fast marketplace checkout (${methods.length}).`} breadcrumb="Payment Methods"
      headerAction={!showForm ? <button type="button" className="btn-primary" onClick={handleOpenAddForm}>+ Add Mobile Money</button> : undefined}>
      {successMessage && <div className="empty-note" style={{marginBottom:16, color:"#194b38", borderColor:"#b9d6c3", background:"#edf3ef"}}>{successMessage}</div>}
      {actionError && <div className="empty-note" style={{marginBottom:16, color:"#c45c5c"}}>{actionError}</div>}
      {showForm && (
        <div className="panel panel-pad" style={{marginBottom:18}}>
          <div className="row-between" style={{borderBottom:"1px solid var(--border)", paddingBottom:12, marginBottom:16}}>
            <h2 style={{fontSize:14, fontWeight:700}}>{editingId ? "Edit Mobile Money Account" : "Add Mobile Money Account"}</h2>
            <button type="button" className="btn-danger-text" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</button>
          </div>
          {error && <div className="empty-note" style={{marginBottom:14, color:"#c45c5c"}}>{error}</div>}
          <form onSubmit={handleSubmit} className="stack">
            <div className="form-grid">
              <div className="field">
                <label>Provider Network *</label>
                <select required value={formData.provider} onChange={(e) => setFormData({ ...formData, provider: e.target.value })}>
                  <option value="" disabled>Select network</option>
                  <option value="MTN Mobile Money">MTN Mobile Money</option>
                  <option value="Telecel Cash">Telecel Cash (Vodafone)</option>
                  <option value="AT Money">AT Money (AirtelTigo)</option>
                </select>
              </div>
              <div className="field"><label>Account Holder Name *</label><input required value={formData.accountName} onChange={(e) => setFormData({ ...formData, accountName: e.target.value })} placeholder="Name registered on SIM card" /></div>
              <div className="field full"><label>Mobile Money Number *</label><input required value={formData.accountNumber} onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })} placeholder="e.g. 024 123 4567" /></div>
            </div>
            <label style={{display:"flex", alignItems:"center", gap:8, fontSize:11, fontWeight:700, cursor:"pointer"}}>
              <input type="checkbox" checked={formData.isDefault} onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })} /> Set as default Mobile Money payment method
            </label>
            <div style={{display:"flex", justifyContent:"flex-end", gap:10}}>
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? "Saving..." : editingId ? "Update Account" : "Save Mobile Money"}</button>
            </div>
          </form>
        </div>
      )}
      {isLoading ? <div className="empty-box">Loading payment methods...</div> : loadError ? (
        <div className="empty-box">{loadError} <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={loadPaymentMethods}>Try again</button></div>
      ) : methods.length === 0 ? (
        <div className="empty-box">No saved Mobile Money accounts yet. <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={handleOpenAddForm}>Add your first account</button></div>
      ) : (
        <div className="stack">
          {methods.map((method) => (
            <div key={method.id} className="list-card row-between" style={{alignItems:"center"}}>
              <div style={{minWidth:0}}>
                <div style={{display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:6}}>
                  <strong style={{fontSize:12}}>{method.provider}</strong>
                  {method.accountName && <span className="muted">{method.accountName}</span>}
                  {method.isDefault && <span className="pill">Default</span>}
                </div>
                <div style={{fontSize:12, fontWeight:700, letterSpacing:".5px"}}>{method.accountNumber || (method.last4 ? `•••• ${method.last4}` : "Number unavailable")}</div>
              </div>
              <div style={{display:"flex", alignItems:"center", gap:10, flexShrink:0}}>
                {!method.isDefault && <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={() => handleSetDefault(method.id)}>Set Default</button>}
                <button type="button" className="btn-secondary" onClick={() => handleOpenEditForm(method)}>Edit</button>
                <button type="button" className="btn-danger-text" onClick={() => handleRemove(method.id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </CustomerAccountShell>
  );
}
