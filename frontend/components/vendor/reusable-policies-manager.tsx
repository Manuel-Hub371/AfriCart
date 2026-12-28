"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Award, Edit2, FileText, Loader2, Plus, RotateCcw, ShieldCheck, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, parseApiResponse } from "@/lib/api/client";
import { MarkdownEditor, MarkdownDocument } from "./markdown-policy-editor";

type PolicyType = "generalStore" | "privacy" | "refund" | "return" | "warranty";

type PolicyItem = {
  id: string;
  name: string;
  content?: string | null;
  isActive?: boolean;
  effectiveDate?: string | null;
  [key: string]: any;
};

type PolicyForm = { name: string; content: string; effectiveDate: string; isActive: boolean };

const CONFIG: Record<PolicyType, { label: string; endpoint: string; collection: string; icon: typeof FileText; description: string; guidance: string[]; template: string }> = {
  generalStore: {
    label: "Store Policy",
    endpoint: "/api/vendor/store-policies",
    collection: "generalStore",
    icon: FileText,
    description: "Give customers one clear document covering your store terms, responsibilities and transaction conditions.",
    guidance: ["General information about your store", "Terms and conditions governing purchases", "Customer and seller responsibilities", "Order acceptance, cancellation and dispute resolution"],
    template: "# Store Policy\n\n## Overview\n\n[Introduce your store and explain the general purpose of this policy.]\n\n## Terms and Conditions\n\n[Explain the terms customers agree to when purchasing from your store.]\n\n## Customer Responsibilities\n\n[Describe what you expect from customers when placing orders.]\n\n## Seller Responsibilities\n\n[Explain your responsibilities as a seller.]\n\n## Order Acceptance and Cancellation\n\n[Explain how orders are accepted and under what circumstances cancellations are allowed.]\n\n## Dispute Resolution\n\n[Explain how customers can raise concerns and how disputes are handled.]",
  },
  privacy: {
    label: "Privacy Policy",
    endpoint: "/api/vendor/privacy-policies",
    collection: "privacy",
    icon: ShieldCheck,
    description: "Explain clearly how customer information is collected, used, protected and managed.",
    guidance: ["Personal information collected from customers", "How information is used and shared", "Data storage and security practices", "Customer privacy rights and contact information"],
    template: "# Privacy Policy\n\n## Introduction\n\n[Explain the purpose and scope of this privacy policy.]\n\n## Information We Collect\n\n[Describe the personal information collected from customers.]\n\n## How Information Is Used\n\n[Explain how customer information is used to operate your store.]\n\n## Information Sharing\n\n[Describe third-party services or circumstances where information may be shared.]\n\n## Data Security and Retention\n\n[Describe your data storage, security and retention practices.]\n\n## Customer Privacy Rights\n\n[Explain how customers can exercise their privacy rights.]\n\n## Contact\n\n[Provide contact information for privacy questions.]",
  },
  refund: {
    label: "Refund Policy",
    endpoint: "/api/vendor/policies/refund",
    collection: "refund",
    icon: RotateCcw,
    description: "Set out the conditions, process and exceptions for customers requesting a refund.",
    guidance: ["Conditions for eligible refunds", "Refund request procedures and timelines", "Refund processing and payment methods", "Exceptions and special circumstances"],
    template: "# Refund Policy\n\n## Overview\n\n[Explain when customers may request a refund.]\n\n## Eligibility\n\n[Describe eligible and ineligible purchases without making promises you do not offer.]\n\n## How to Request a Refund\n\n[Explain the steps customers should follow to submit a request.]\n\n## Processing\n\n[Describe how requests are reviewed and processed.]\n\n## Exceptions\n\n[List any special circumstances or exclusions.]",
  },
  warranty: {
    label: "Warranty Policy",
    endpoint: "/api/vendor/policies/warranty",
    collection: "warranty",
    icon: Award,
    description: "Describe warranty coverage and how customers can make a claim for eligible products.",
    guidance: ["Products covered by warranties", "Coverage duration and scope", "What is not covered", "Claim, repair or replacement procedures"],
    template: "# Warranty Policy\n\n## Overview\n\n[Explain which products are covered by a warranty.]\n\n## Coverage\n\n[Describe what the warranty covers and its duration.]\n\n## Exclusions\n\n[Explain what the warranty does not cover.]\n\n## Warranty Claims\n\n[Describe how customers can submit a warranty claim.]\n\n## Repair or Replacement\n\n[Explain the available resolution process.]",
  },
  return: {
    label: "Return Policy",
    endpoint: "/api/vendor/policies/return",
    collection: "return",
    icon: Truck,
    description: "Help customers understand return eligibility, product condition and exchange procedures.",
    guidance: ["Products eligible for returns", "Return windows and product condition requirements", "Return shipping responsibilities", "Exchange procedures and excluded items"],
    template: "# Return Policy\n\n## Overview\n\n[Explain which products may be returned.]\n\n## Return Eligibility\n\n[Describe the eligibility window and required product condition.]\n\n## How to Request a Return\n\n[Explain how customers should start a return request.]\n\n## Shipping Responsibilities\n\n[Explain how return shipping is handled.]\n\n## Exchanges\n\n[Describe your exchange procedure, if offered.]\n\n## Exclusions\n\n[List items or circumstances excluded from returns.]",
  },
};

const EMPTY_FORM: PolicyForm = { name: "", content: "", effectiveDate: "", isActive: true };

export function ReusablePoliciesManager() {
  const [activeTab, setActiveTab] = useState<PolicyType>("generalStore");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [policies, setPolicies] = useState<Record<string, PolicyItem[]>>({ shipping: [], refund: [], return: [], warranty: [], generalStore: [], privacy: [] });
  const [selectedStorePolicyId, setSelectedStorePolicyId] = useState("");
  const [selectedPrivacyPolicyId, setSelectedPrivacyPolicyId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignMessage, setAssignMessage] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PolicyItem | null>(null);
  const [form, setForm] = useState<PolicyForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const config = CONFIG[activeTab];
  const activeItems = policies[config.collection] || [];

  const loadPolicies = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch("/api/vendor/policies");
      const data = await parseApiResponse<any>(response);
      if (!response.ok) throw new Error(data?.error || "Failed to load policies");
      setPolicies(data?.policies || {});
      setSelectedStorePolicyId(data?.policies?.currentStorePolicyId || "");
      setSelectedPrivacyPolicyId(data?.policies?.currentPrivacyPolicyId || "");
    } catch (err: any) {
      setError(err?.message || "Failed to load policies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadPolicies(); }, []);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: PolicyItem) => {
    setEditingItem(item);
    setForm({ name: item.name || "", content: item.content || "", effectiveDate: item.effectiveDate || "", isActive: item.isActive !== false });
    setModalOpen(true);
  };

  const savePolicy = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return setError("A policy title is required.");
    if (!form.content.trim()) return setError("Write policy content or insert the suggested template before saving.");
    setSaving(true);
    setError(null);
    try {
      const response = await apiFetch(editingItem ? `${config.endpoint}/${editingItem.id}` : config.endpoint, {
        method: editingItem ? "PUT" : "POST",
        body: { name: form.name.trim(), content: form.content, effectiveDate: form.effectiveDate || null, isActive: form.isActive },
      });
      const data = await parseApiResponse<any>(response);
      if (!response.ok) throw new Error(data?.error || "Failed to save policy");
      setModalOpen(false);
      await loadPolicies();
    } catch (err: any) {
      setError(err?.message || "Failed to save policy");
    } finally {
      setSaving(false);
    }
  };

  const deletePolicy = async (item: PolicyItem) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    try {
      const response = await apiFetch(`${config.endpoint}/${item.id}`, { method: "DELETE" });
      const data = await parseApiResponse<any>(response);
      if (!response.ok) throw new Error(data?.error || "Failed to delete policy");
      await loadPolicies();
    } catch (err: any) {
      setError(err?.message || "Failed to delete policy");
    }
  };

  const toggleActive = async (item: PolicyItem) => {
    try {
      const response = await apiFetch(`${config.endpoint}/${item.id}`, { method: "PUT", body: { isActive: !item.isActive } });
      const data = await parseApiResponse<any>(response);
      if (!response.ok) throw new Error(data?.error || "Failed to update policy status");
      await loadPolicies();
    } catch (err: any) {
      setError(err?.message || "Failed to update policy status");
    }
  };

  const assignPolicies = async () => {
    setAssigning(true);
    setAssignMessage(null);
    try {
      const response = await apiFetch("/api/vendor/policies", { method: "POST", body: { currentStorePolicyId: selectedStorePolicyId || null, currentPrivacyPolicyId: selectedPrivacyPolicyId || null } });
      const data = await parseApiResponse<any>(response);
      if (!response.ok) throw new Error(data?.error || "Failed to assign policies");
      setAssignMessage("Active storefront policies updated.");
      await loadPolicies();
    } catch (err: any) {
      setError(err?.message || "Failed to assign policies");
    } finally {
      setAssigning(false);
    }
  };

  const tabs = useMemo(() => Object.entries(CONFIG) as [PolicyType, typeof CONFIG[PolicyType]][], []);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div><p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">Merchant documents</p><h2 className="mt-1 text-xl font-black text-gray-900">Store Policies</h2><p className="mt-1 max-w-2xl text-sm text-gray-500">Write each policy as one professional Markdown document. Customers will see the same formatted document on your storefront.</p></div>
          <Button onClick={openCreate} className="gap-2 rounded-xl gradient-primary text-white"><Plus className="h-4 w-4" />New {config.label}</Button>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {tabs.map(([key, item]) => { const Icon = item.icon; return <button key={key} type="button" onClick={() => setActiveTab(key)} className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-center text-xs font-extrabold transition ${activeTab === key ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-gray-200 text-gray-500 hover:border-emerald-200 hover:bg-gray-50"}`}><Icon className="h-5 w-5" /><span>{item.label}</span></button>; })}
        </div>
      </div>

      {error && <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
      {assignMessage && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{assignMessage}</div>}

      {(activeTab === "generalStore" || activeTab === "privacy") && (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div><p className="text-sm font-extrabold text-emerald-950">Choose the document shown on your storefront</p><p className="mt-1 text-xs text-emerald-800">Creating a policy does not publish it until you select it here.</p></div>
          <div className="mt-3 flex flex-col gap-2 sm:mt-0 sm:flex-row">
            <select value={activeTab === "generalStore" ? selectedStorePolicyId : selectedPrivacyPolicyId} onChange={(event) => activeTab === "generalStore" ? setSelectedStorePolicyId(event.target.value) : setSelectedPrivacyPolicyId(event.target.value)} className="h-10 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-bold text-gray-700"><option value="">No document selected</option>{activeItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <Button type="button" onClick={assignPolicies} disabled={assigning} variant="outline" className="h-10 rounded-xl border-emerald-300 text-xs font-bold text-emerald-800">{assigning ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish selection"}</Button>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4"><div><h3 className="text-base font-black text-gray-900">{config.label}</h3><p className="mt-1 text-xs text-gray-500">{config.description}</p></div><Button onClick={openCreate} variant="outline" className="hidden gap-2 rounded-xl text-xs font-bold sm:flex"><Plus className="h-4 w-4" />Create</Button></div>
        {loading ? <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-emerald-600" /></div> : activeItems.length === 0 ? <div className="rounded-2xl border border-dashed border-gray-300 py-14 text-center"><FileText className="mx-auto h-9 w-9 text-gray-300" /><p className="mt-3 text-sm font-bold text-gray-700">No {config.label.toLowerCase()} documents yet</p><p className="mt-1 text-xs text-gray-500">Start from scratch or insert the suggested Markdown template.</p><Button onClick={openCreate} className="mt-4 gap-2 rounded-xl gradient-primary text-white"><Plus className="h-4 w-4" />Create document</Button></div> : <div className="grid gap-4 lg:grid-cols-2">{activeItems.map((item) => <article key={item.id} className="rounded-2xl border border-gray-200 p-4 transition hover:border-emerald-200 hover:shadow-sm"><div className="flex items-start justify-between gap-3"><div><h4 className="text-sm font-extrabold text-gray-900">{item.name}</h4><p className="mt-1 text-[11px] text-gray-400">Updated {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "recently"}</p></div><button type="button" onClick={() => toggleActive(item)} className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${item.isActive ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-500"}`}>{item.isActive ? "Active" : "Inactive"}</button></div><div className="mt-4 max-h-48 overflow-hidden rounded-xl bg-gray-50 p-4"><MarkdownDocument content={item.content} className="text-xs" /></div><div className="mt-4 flex justify-end gap-2 border-t border-gray-100 pt-3"><Button variant="ghost" size="sm" onClick={() => openEdit(item)} className="gap-1.5 text-xs font-bold text-gray-600"><Edit2 className="h-3.5 w-3.5" />Edit</Button><Button variant="ghost" size="sm" onClick={() => deletePolicy(item)} className="gap-1.5 text-xs font-bold text-red-500"><Trash2 className="h-3.5 w-3.5" />Delete</Button></div></article>)}</div>}
      </div>

      {modalOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"><div className="mx-auto my-4 max-w-5xl rounded-3xl bg-white shadow-2xl sm:my-8"><div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5 sm:p-7"><div><p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">{editingItem ? "Edit document" : "New document"}</p><h3 className="mt-1 text-xl font-black text-gray-900">{config.label}</h3></div><button type="button" onClick={() => setModalOpen(false)} className="text-2xl font-light text-gray-400 hover:text-gray-700" aria-label="Close">×</button></div><form onSubmit={savePolicy} className="space-y-5 p-5 sm:p-7"><div><label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-gray-700">Document title *</label><Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder={`e.g. ${config.label}`} className="h-11 rounded-xl" /></div><MarkdownEditor value={form.content} onChange={(content) => setForm({ ...form, content })} placeholder={`Start writing your ${config.label.toLowerCase()} here...`} template={config.template} guidance={config.guidance} /><div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-gray-700">Effective date</label><Input type="date" value={form.effectiveDate} onChange={(event) => setForm({ ...form, effectiveDate: event.target.value })} className="h-11 rounded-xl" /></div><label className="flex items-center gap-2 self-end text-xs font-bold text-gray-600"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 accent-emerald-600" />Available for publishing</label></div><div className="flex justify-end gap-2 border-t border-gray-100 pt-5"><Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="rounded-xl">Cancel</Button><Button type="submit" disabled={saving} className="gap-2 rounded-xl gradient-primary text-white">{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Saving..." : editingItem ? "Save changes" : "Save document"}</Button></div></form></div></div>}
    </div>
  );
}
