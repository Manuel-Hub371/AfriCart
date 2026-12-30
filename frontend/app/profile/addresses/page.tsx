"use client";

import { useEffect, useState } from "react";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import { apiFetch } from "@/lib/api/client";

export default function AddressesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const initialFormState = {
    type: "shipping", firstName: "", lastName: "", phone: "", streetAddress: "",
    city: "", region: "", country: "", postalCode: "", isDefault: false,
  };
  const [formData, setFormData] = useState(initialFormState);

  async function loadAddresses() {
    try {
      setIsLoading(true);
      setLoadError(null);
      setAddresses([]);
      const res = await apiFetch("/api/addresses");
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Failed to load addresses"); }
      const data = await res.json();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (err: any) { setLoadError(err.message || "Failed to load addresses"); }
    finally { setIsLoading(false); }
  }
  useEffect(() => { loadAddresses(); }, []);

  const handleOpenAddForm = () => { setEditingId(null); setFormData(initialFormState); setError(null); setShowForm(true); };
  const handleOpenEditForm = (address: any) => {
    setEditingId(address.id);
    setFormData({
      type: address.type || "shipping", firstName: address.firstName || "", lastName: address.lastName || "",
      phone: address.phone || "", streetAddress: address.streetAddress || "", city: address.city || "",
      region: address.region || "", country: address.country || "", postalCode: address.postalCode || "",
      isDefault: Boolean(address.isDefault),
    });
    setError(null); setShowForm(true);
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSubmitting(true); setError(null);
    try {
      const url = editingId ? `/api/addresses/${editingId}` : "/api/addresses";
      const method = editingId ? "PATCH" : "POST";
      const res = await apiFetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || `Failed to ${editingId ? "update" : "add"} address`); }
      const data = await res.json();
      setAddresses(Array.isArray(data) ? data : []); setShowForm(false); setEditingId(null); setFormData(initialFormState);
      setSuccessMessage(editingId ? "Address updated successfully!" : "New shipping address added successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) { setError(err.message || "An error occurred"); }
    finally { setIsSubmitting(false); }
  };
  const handleSetDefault = async (id: string) => {
    try {
      setActionError(null);
      const res = await apiFetch(`/api/addresses/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isDefault: true }) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Failed to update address"); }
      const data = await res.json();
      setAddresses(Array.isArray(data) ? data : []); setSuccessMessage("Set as default shipping address!"); setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) { setActionError(err.message || "Failed to update address"); }
  };
  const handleDelete = async (id: string) => {
    try {
      setActionError(null);
      const res = await apiFetch(`/api/addresses/${id}`, { method: "DELETE" });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Failed to delete address"); }
      const data = await res.json();
      setAddresses(Array.isArray(data) ? data : []); setSuccessMessage("Address deleted!"); setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) { setActionError(err.message || "Failed to delete address"); }
  };

  const f = (name: keyof typeof formData, label: string, placeholder = "", required = false, full = false) => (
    <div className={full ? "field full" : "field"}>
      <label>{label}</label>
      <input value={(formData as any)[name]} onChange={(e) => setFormData({ ...formData, [name]: e.target.value })} placeholder={placeholder} required={required} />
    </div>
  );

  return (
    <CustomerAccountShell title="My Shipping Addresses" subtitle={`Manage your saved delivery destinations and default checkout address (${addresses.length}).`} breadcrumb="Addresses"
      headerAction={!showForm ? <button type="button" className="btn-primary" onClick={handleOpenAddForm}>+ Add New Address</button> : undefined}>
      {successMessage && <div className="empty-note" style={{marginBottom:16, color:"#194b38", borderColor:"#b9d6c3", background:"#edf3ef"}}>{successMessage}</div>}
      {actionError && <div className="empty-note" style={{marginBottom:16, color:"#c45c5c"}}>{actionError}</div>}
      {showForm && (
        <div className="panel panel-pad" style={{marginBottom:18}}>
          <div className="row-between" style={{borderBottom:"1px solid var(--border)", paddingBottom:12, marginBottom:16}}>
            <h2 style={{fontSize:14, fontWeight:700}}>{editingId ? "Edit Delivery Address" : "Add New Delivery Address"}</h2>
            <button type="button" className="btn-danger-text" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</button>
          </div>
          {error && <div className="empty-note" style={{marginBottom:14, color:"#c45c5c"}}>{error}</div>}
          <form onSubmit={handleSubmit} className="stack">
            <div className="form-grid">
              <div className="field">
                <label>Address Type</label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                  <option value="shipping">Shipping Address</option><option value="billing">Billing Address</option>
                </select>
              </div>
              {f("phone", "Phone Number *", "+233 xx xxx xxxx", true)}
              {f("firstName", "First Name *", "", true)}
              {f("lastName", "Last Name *", "", true)}
              {f("streetAddress", "Street Address *", "e.g. 12 Ring Road Central, Apt 4B", true, true)}
              {f("city", "City *", "Accra", true)}
              {f("region", "Region / State *", "Greater Accra", true)}
              {f("country", "Country *", "", true)}
              {f("postalCode", "Postal / ZIP Code", "e.g. GA-183-9020")}
            </div>
            <label style={{display:"flex", alignItems:"center", gap:8, fontSize:11, fontWeight:700, cursor:"pointer"}}>
              <input type="checkbox" checked={formData.isDefault} onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })} /> Set as default delivery address for checkout
            </label>
            <div style={{display:"flex", justifyContent:"flex-end", gap:10}}>
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? "Saving..." : editingId ? "Update Address" : "Save Address"}</button>
            </div>
          </form>
        </div>
      )}
      {isLoading ? <div className="empty-box">Loading addresses...</div> : loadError ? (
        <div className="empty-box">{loadError} <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={loadAddresses}>Try again</button></div>
      ) : addresses.length === 0 ? (
        <div className="empty-box">No saved delivery addresses yet. <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={handleOpenAddForm}>Add your first address</button></div>
      ) : (
        <div className="form-grid">
          {addresses.map((address) => (
            <div key={address.id} className="list-card">
              <div className="row-between" style={{alignItems:"center", marginBottom:12}}>
                <div><strong style={{fontSize:12}}>{address.firstName} {address.lastName}</strong><div className="muted" style={{textTransform:"uppercase", letterSpacing:".5px"}}>{address.type || "shipping"} address</div></div>
                {address.isDefault ? <span className="pill">Default</span> : <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={() => handleSetDefault(address.id)}>Set Default</button>}
              </div>
              <div className="muted" style={{fontSize:11, lineHeight:1.7, color:"#3f4742"}}>{address.streetAddress}, {address.city}, {address.region}, {address.country}{address.postalCode ? ` (${address.postalCode})` : ""}</div>
              <div className="muted" style={{marginTop:6}}>Phone: <strong style={{color:"#252d28"}}>{address.phone}</strong></div>
              <div style={{display:"flex", justifyContent:"flex-end", gap:10, marginTop:14, paddingTop:12, borderTop:"1px solid var(--border)"}}>
                <button type="button" className="btn-secondary" onClick={() => handleOpenEditForm(address)}>Edit</button>
                <button type="button" className="btn-danger-text" onClick={() => handleDelete(address.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </CustomerAccountShell>
  );
}
