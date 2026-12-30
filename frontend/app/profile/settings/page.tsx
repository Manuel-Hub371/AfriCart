"use client";

import { useState, useRef, useEffect } from "react";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import { useUpload } from "@/lib/hooks/use-upload";
import { useAuth } from "@/lib/auth/context";
import { apiFetch } from "@/lib/api/client";

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, uploading: uploadingPhoto } = useUpload();

  useEffect(() => {
    if (user) setFormData((prev) => ({ ...prev, firstName: user.firstName || "", lastName: user.lastName || "", email: user.email || "", phone: user.phone || "" }));
  }, [user]);
  useEffect(() => { if (user) setAvatarUrl(user.avatar || ""); }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value });
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaveError(null);
    try {
      const url = await uploadFile(file);
      if (url) {
        const res = await apiFetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar: url }) });
        if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed to save photo"); }
        const d = await res.json();
        setAvatarUrl(url);
        if (d.user) updateUser(d.user);
      }
    } catch (err: any) { setSaveError(err.message || "Failed to upload photo"); }
    e.target.value = "";
  };

  const handleRemovePhoto = async () => {
    setSaveError(null);
    try {
      const res = await apiFetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar: null }) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed to remove photo"); }
      const d = await res.json();
      setAvatarUrl("");
      if (d.user) updateUser(d.user);
    } catch (err: any) { setSaveError(err.message || "Failed to remove photo"); }
  };

  const handleSave = async () => {
    setIsSaving(true); setSaveSuccess(false); setSaveError(null);
    try {
      const res = await apiFetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        firstName: formData.firstName, lastName: formData.lastName, phone: formData.phone, avatar: avatarUrl || null,
      }) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || "Failed to save profile changes"); }
      const d = await res.json();
      if (d.user) updateUser(d.user);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) { setSaveError(err.message || "Failed to save settings"); }
    finally { setIsSaving(false); }
  };

  const displayName = `${formData.firstName} ${formData.lastName}`.trim();
  const initials = displayName ? displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "U";

  return (
    <CustomerAccountShell title="Account Settings" subtitle="Manage your personal profile details, notification preferences, and region settings." breadcrumb="Settings"
      headerAction={<button type="button" className="btn-primary" onClick={handleSave} disabled={isSaving}>{isSaving ? "Saving..." : "Save Changes"}</button>}>
      {saveSuccess && <div className="empty-note" style={{marginBottom:16, color:"#194b38", borderColor:"#b9d6c3", background:"#edf3ef"}}>Profile updated successfully!</div>}
      {saveError && <div className="empty-note" style={{marginBottom:16, color:"#c45c5c"}}>{saveError}</div>}
      <div className="stack">
        <div className="panel panel-pad">
          <h2 style={{fontSize:14, fontWeight:700, marginBottom:16}}>Profile Picture</h2>
          <div style={{display:"flex", alignItems:"center", gap:16}}>
            <div className="avatar" style={{height:64, width:64, fontSize:18}}>{avatarUrl ? <img src={avatarUrl} alt="Avatar" /> : initials}</div>
            <div style={{display:"flex", flexDirection:"column", gap:6}}>
              <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" id="profile-photo-input" />
              <div style={{display:"flex", gap:8, flexWrap:"wrap"}}>
                <button type="button" className="btn-secondary" disabled={uploadingPhoto} onClick={() => photoInputRef.current?.click()}>{uploadingPhoto ? "Uploading..." : "Upload Photo"}</button>
                {avatarUrl && <button type="button" className="btn-danger-text" onClick={handleRemovePhoto}>Remove</button>}
              </div>
              <span className="muted">PNG or JPG up to 10 MB</span>
            </div>
          </div>
        </div>

        <div className="panel panel-pad">
          <h2 style={{fontSize:14, fontWeight:700, marginBottom:16}}>Personal Information</h2>
          <div className="form-grid">
            <div className="field"><label>First Name</label><input name="firstName" value={formData.firstName} onChange={handleChange} /></div>
            <div className="field"><label>Last Name</label><input name="lastName" value={formData.lastName} onChange={handleChange} /></div>
            <div className="field full"><label>Email Address</label><input type="email" name="email" value={formData.email} disabled style={{background:"#f1f2ef", cursor:"not-allowed"}} /></div>
            <div className="field full"><label>Phone Number</label><input name="phone" value={formData.phone} onChange={handleChange} /></div>
          </div>
        </div>

        <div style={{display:"flex", justifyContent:"flex-end"}}>
          <button type="button" className="btn-primary" onClick={handleSave} disabled={isSaving}>{isSaving ? "Saving..." : "Save Changes"}</button>
        </div>
      </div>
    </CustomerAccountShell>
  );
}
