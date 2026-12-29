"use client";

import { useEffect, useState } from "react";
import type { ReactNode, ElementType } from "react";
import { salespersonsApi } from "@/lib/api";
import { SalesPerson } from "@/types/salesperson";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import BranchSelect, { WorkingBranchSelect } from "@/components/BranchSelect";
import {
  AlertTriangle,
  CheckCircle2,
  Contact,
  FileImage,
  IdCard,
  Loader2,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
  X,
} from "lucide-react";

interface SPEditModalProps {
  salesperson: SalesPerson;
  onClose: () => void;
  onSuccess: () => void;
}

type FormState = {
  first_name: string;
  middle_name: string;
  last_name: string;
  irdai_urn: string;
  certificate_expiry_date: string;
  effective_date: string;
  mobile_number: string;
  email_id: string;
  status: SalesPerson["status"];
  pan_number: string;
  aadhaar_number: string;
  training_id: string;
  current_working_branch: string;
};

const dateValue = (value?: string | null) => value ? value.split("T")[0] : "";

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id?: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-slate-600">
        {label}{required ? " *" : ""}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-[11px] leading-4 text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: ElementType;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 rounded-md bg-blue-50 p-2 text-blue-700">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 rounded-lg border border-blue-200/80 bg-blue-50/20 p-3 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

export default function SPEditModal({
  salesperson,
  onClose,
  onSuccess,
}: SPEditModalProps) {
  const [formData, setFormData] = useState<FormState>({
    first_name: salesperson.first_name || "",
    middle_name: salesperson.middle_name || "",
    last_name: salesperson.last_name || "",
    irdai_urn: salesperson.irdai_urn || "",
    certificate_expiry_date: dateValue(salesperson.certificate_expiry_date),
    effective_date: dateValue(salesperson.effective_date),
    mobile_number: salesperson.mobile_number || "",
    email_id: salesperson.email_id || "",
    status: salesperson.status,
    pan_number: salesperson.pan_number || "",
    aadhaar_number: salesperson.aadhaar_number || "",
    training_id: salesperson.training_id || "",
    current_working_branch: salesperson.current_working_branch || "",
  });

  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [panCardFile, setPanCardFile] = useState<File | null>(null);
  const [newPanPreviewUrl, setNewPanPreviewUrl] = useState<string | null>(null);
  const [currentPanUrl, setCurrentPanUrl] = useState<string | null>(null);
  const [panLoading, setPanLoading] = useState(false);
  const [eSignFile, setESignFile] = useState<File | null>(null);
  const [newESignPreviewUrl, setNewESignPreviewUrl] = useState<string | null>(null);
  const [currentESignUrl, setCurrentESignUrl] = useState<string | null>(null);
  const [eSignLoading, setESignLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningConfirmed, setWarningConfirmed] = useState(false);

  useEffect(() => {
    const activeBranches = salesperson.branch_mappings
      ?.filter((mapping) => mapping.status === "Active")
      .map((mapping) => mapping.branch_name);
    setSelectedBranches(activeBranches?.length ? activeBranches : salesperson.branches || []);
  }, [salesperson]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    const loadCurrentPan = async () => {
      if (!salesperson.has_pan_card) return;
      setPanLoading(true);
      try {
        const blob = await salespersonsApi.downloadPanCard(salesperson.id);
        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob);
          setCurrentPanUrl(objectUrl);
        }
      } catch (error) {
        console.error("Unable to load current PAN card preview:", error);
      } finally {
        if (!cancelled) setPanLoading(false);
      }
    };

    loadCurrentPan();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [salesperson.id, salesperson.has_pan_card]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    const loadCurrentESign = async () => {
      if (!salesperson.has_e_sign) return;
      setESignLoading(true);
      try {
        const blob = await salespersonsApi.downloadESign(salesperson.id);
        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob);
          setCurrentESignUrl(objectUrl);
        }
      } catch (error) {
        console.error("Unable to load current e-sign preview:", error);
      } finally {
        if (!cancelled) setESignLoading(false);
      }
    };

    loadCurrentESign();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [salesperson.id, salesperson.has_e_sign]);

  useEffect(() => {
    return () => {
      if (newPanPreviewUrl) URL.revokeObjectURL(newPanPreviewUrl);
      if (newESignPreviewUrl) URL.revokeObjectURL(newESignPreviewUrl);
    };
  }, [newPanPreviewUrl, newESignPreviewUrl]);

  useEffect(() => {
    const changingAwayFromActive =
      salesperson.status === "Active" &&
      (formData.status === "Inactive" || formData.status === "Exited");
    setShowWarning(changingAwayFromActive);
    if (!changingAwayFromActive) setWarningConfirmed(false);
  }, [formData.status, salesperson.status]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setFormData((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!formData.first_name.trim()) next.first_name = "First name is required.";
    if (!formData.last_name.trim()) next.last_name = "Last name is required.";
    if (!formData.irdai_urn.trim()) {
      next.irdai_urn = "IRDAI URN is required.";
    } else if (!/^[a-zA-Z0-9]+$/.test(formData.irdai_urn.trim())) {
      next.irdai_urn = "IRDAI URN must contain letters and numbers only.";
    }
    if (!formData.mobile_number.trim()) {
      next.mobile_number = "Mobile number is required.";
    } else if (!/^[0-9]{10}$/.test(formData.mobile_number.trim())) {
      next.mobile_number = "Enter a valid 10-digit mobile number.";
    }
    if (!formData.email_id.trim()) {
      next.email_id = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_id.trim())) {
      next.email_id = "Enter a valid email address.";
    }
    if (!formData.effective_date) next.effective_date = "Effective date is required.";
    if (!formData.certificate_expiry_date) {
      next.certificate_expiry_date = "Certificate expiry date is required.";
    } else if (
      formData.effective_date &&
      formData.certificate_expiry_date < formData.effective_date
    ) {
      next.certificate_expiry_date = "Expiry date cannot be earlier than effective date.";
    } else if (
      formData.status === "Active" &&
      formData.certificate_expiry_date < new Date().toISOString().slice(0, 10)
    ) {
      next.certificate_expiry_date = "Active SP certificate must not be expired.";
    }

    if (!formData.current_working_branch.trim()) {
      next.current_working_branch = "Working branch is required.";
    }
    if (formData.status === "Active" && selectedBranches.length === 0) {
      next.branches = "At least one branch is required for an Active SP.";
    }

    // The API returns masked PAN/Aadhaar. Keep those values unchanged unless replaced.
    if (formData.pan_number && !formData.pan_number.startsWith("X") &&
        !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.pan_number.toUpperCase())) {
      next.pan_number = "Enter a valid PAN, e.g. ABCDE1234F.";
    }
    if (formData.aadhaar_number && !formData.aadhaar_number.startsWith("X") &&
        !/^[0-9]{12}$/.test(formData.aadhaar_number)) {
      next.aadhaar_number = "Aadhaar number must be exactly 12 digits.";
    }

    if (panCardFile) {
      if (!["image/jpeg", "image/png"].includes(panCardFile.type)) {
        next.pan_card = "Only JPG and PNG images are allowed.";
      } else if (panCardFile.size > 2 * 1024 * 1024) {
        next.pan_card = "PAN card image must be 2 MB or smaller.";
      }
    }

    if (eSignFile) {
      if (!["image/jpeg", "image/png"].includes(eSignFile.type)) {
        next.e_sign = "Only JPG and PNG images are allowed.";
      } else if (eSignFile.size > 2 * 1024 * 1024) {
        next.e_sign = "E-sign image must be 2 MB or smaller.";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePanCardChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (newPanPreviewUrl) URL.revokeObjectURL(newPanPreviewUrl);
    setPanCardFile(file);
    setNewPanPreviewUrl(URL.createObjectURL(file));
    setErrors((current) => ({ ...current, pan_card: "" }));
  };

  const clearNewPanCard = () => {
    if (newPanPreviewUrl) URL.revokeObjectURL(newPanPreviewUrl);
    setNewPanPreviewUrl(null);
    setPanCardFile(null);
  };

  const handleESignChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (newESignPreviewUrl) URL.revokeObjectURL(newESignPreviewUrl);
    setESignFile(file);
    setNewESignPreviewUrl(URL.createObjectURL(file));
    setErrors((current) => ({ ...current, e_sign: "" }));
  };

  const clearNewESign = () => {
    if (newESignPreviewUrl) URL.revokeObjectURL(newESignPreviewUrl);
    setNewESignPreviewUrl(null);
    setESignFile(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (showWarning && !warningConfirmed) {
      toast.error("Please confirm the status-change warning.");
      return;
    }
    if (!validate()) {
      toast.error("Please review the highlighted fields.");
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name.trim() || null,
        last_name: formData.last_name.trim(),
        irdai_urn: formData.irdai_urn.trim().toUpperCase(),
        certificate_expiry_date: formData.certificate_expiry_date,
        effective_date: formData.effective_date,
        mobile_number: formData.mobile_number.trim(),
        email_id: formData.email_id.trim(),
        status: formData.status,
        branches: selectedBranches,
        current_working_branch: formData.current_working_branch.trim(),
        training_id: formData.training_id.trim() || null,
      };

      if (formData.pan_number && !formData.pan_number.startsWith("X")) {
        payload.pan_number = formData.pan_number.trim().toUpperCase();
      }
      if (formData.aadhaar_number && !formData.aadhaar_number.startsWith("X")) {
        payload.aadhaar_number = formData.aadhaar_number.trim();
      }

      await salespersonsApi.update(salesperson.id, payload);
      if (panCardFile) await salespersonsApi.uploadPanCard(salesperson.id, panCardFile);
      if (eSignFile) await salespersonsApi.uploadESign(salesperson.id, eSignFile);

      toast.success("Sales Person details updated successfully.");
      onSuccess();
    } catch (error: any) {
      console.error("Error updating salesperson:", error);
      const responseData = error?.response?.data;
      if (responseData && typeof responseData === "object") {
        const apiErrors: Record<string, string> = {};
        Object.entries(responseData).forEach(([key, value]) => {
          apiErrors[key] = Array.isArray(value) ? String(value[0]) : String(value);
        });
        setErrors(apiErrors);
        toast.error("Could not save changes. Please check the highlighted fields.");
      } else {
        toast.error("Failed to update Sales Person. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const statusTone =
    formData.status === "Active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : formData.status === "Exited"
        ? "bg-rose-50 text-rose-700 border-rose-200"
        : "bg-amber-50 text-amber-700 border-amber-200";

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !loading) onClose(); }}>
      <DialogContent className="flex max-h-[94vh] w-[calc(100vw-1.5rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-blue-100 bg-blue-50/40 px-5 py-4 pr-12 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-lg font-semibold text-slate-900">Edit Sales Person</DialogTitle>
            <Badge variant="outline" className={statusTone}>{formData.status}</Badge>
          </div>
          <DialogDescription className="text-xs text-slate-500">
            Update the SP record.
          </DialogDescription>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-900">{salesperson.sp_unique_id}</span>
            <span>Created {dateValue(salesperson.created_at) || "-"}</span>
            <span>Last updated {dateValue(salesperson.updated_at) || "-"}</span>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            <Section icon={UserRound} title="Personal information" description="Update the salesperson's registered name and employee reference.">
              <Field label="SP Unique ID">
                <Input value={salesperson.sp_unique_id} disabled className="h-9 border-blue-200/90 bg-blue-50/50 text-slate-500" />
              </Field>
              <Field id="training_id" label="Training ID" error={errors.training_id}>
                <Input id="training_id" value={formData.training_id} onChange={(e) => updateField("training_id", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" placeholder="Enter training ID" />
              </Field>
              <Field id="first_name" label="First name" required error={errors.first_name}>
                <Input id="first_name" value={formData.first_name} onChange={(e) => updateField("first_name", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
              <Field id="middle_name" label="Middle name">
                <Input id="middle_name" value={formData.middle_name} onChange={(e) => updateField("middle_name", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
              <Field id="last_name" label="Last name" required error={errors.last_name}>
                <Input id="last_name" value={formData.last_name} onChange={(e) => updateField("last_name", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
            </Section>

            <Section icon={Contact} title="Contact information" description="Phone number and official email address.">
              <Field id="mobile_number" label="Mobile number" required error={errors.mobile_number}>
                <Input id="mobile_number" inputMode="numeric" maxLength={10} value={formData.mobile_number} onChange={(e) => updateField("mobile_number", e.target.value.replace(/\D/g, "").slice(0, 10))} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
              <Field id="email_id" label="Email address" required error={errors.email_id}>
                <Input id="email_id" type="email" value={formData.email_id} onChange={(e) => updateField("email_id", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
            </Section>

            <Section icon={IdCard} title="Branch assignment" description="Set the current working branch and the branches mapped to this SP.">
              <Field label="Current working branch" required>
                <WorkingBranchSelect
                  value={formData.current_working_branch}
                  onChange={(value) => updateField("current_working_branch", value)}
                  error={errors.current_working_branch}
                />
              </Field>
              <Field label="Mapped branches" required error={errors.branches} hint="An Active SP must have at least one mapped branch.">
                <BranchSelect selectedBranches={selectedBranches} onBranchesChange={setSelectedBranches} />
              </Field>
            </Section>

            <Section icon={ShieldCheck} title="Regulatory & employment details" description="Manage IRDAI registration, status and certificate validity.">
              <Field id="irdai_urn" label="IRDAI URN" required error={errors.irdai_urn}>
                <Input id="irdai_urn" value={formData.irdai_urn} onChange={(e) => updateField("irdai_urn", e.target.value.toUpperCase())} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
              <Field id="status" label="SP status" required>
                <Select
                  value={formData.status}
                  onValueChange={(value) => updateField("status", value as SalesPerson["status"])}
                >
                  <SelectTrigger className="h-9 w-full border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="Exited">Exited</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field id="effective_date" label="Effective date" required error={errors.effective_date}>
                <Input id="effective_date" type="date" value={formData.effective_date} onChange={(e) => updateField("effective_date", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
              <Field id="certificate_expiry_date" label="Certificate expiry date" required error={errors.certificate_expiry_date}>
                <Input id="certificate_expiry_date" type="date" value={formData.certificate_expiry_date} onChange={(e) => updateField("certificate_expiry_date", e.target.value)} className="h-9 border-blue-200/90 bg-white focus-visible:ring-blue-600" />
              </Field>
            </Section>

            <Section icon={ShieldCheck} title="Identity details" description="Sensitive identifiers are masked by the API. Leave unchanged unless you need to replace them.">
              <Field id="pan_number" label="PAN number" error={errors.pan_number} hint="Enter the complete PAN only if it needs to be changed.">
                <Input id="pan_number" value={formData.pan_number} onFocus={() => { if (formData.pan_number.startsWith("X")) updateField("pan_number", ""); }} onChange={(e) => updateField("pan_number", e.target.value.toUpperCase())} maxLength={10} className="h-9 border-blue-200/90 bg-white font-mono uppercase tracking-wide focus-visible:ring-blue-600" />
              </Field>
              <Field id="aadhaar_number" label="Aadhaar number" error={errors.aadhaar_number} hint="Enter the complete 12-digit number only if it needs to be changed.">
                <Input id="aadhaar_number" value={formData.aadhaar_number} onFocus={() => { if (formData.aadhaar_number.startsWith("X")) updateField("aadhaar_number", ""); }} onChange={(e) => updateField("aadhaar_number", e.target.value.replace(/\D/g, "").slice(0, 12))} maxLength={12} className="h-9 border-blue-200/90 bg-white font-mono tracking-wide focus-visible:ring-blue-600" />
              </Field>
              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-slate-900">PAN card document</p>
                      <p className="text-[11px] text-slate-500">Existing document can be retained or replaced with a JPG/PNG up to 2 MB.</p>
                    </div>
                    {salesperson.has_pan_card && !panCardFile && <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">Already uploaded</Badge>}
                  </div>
                  {newPanPreviewUrl ? (
                    <div className="rounded-lg border border-blue-200/80 bg-blue-50/20 p-3">
                      <div className="flex items-center justify-between gap-3 pb-2">
                        <div className="flex min-w-0 items-center gap-2 text-xs">
                          <FileImage className="h-4 w-4 shrink-0 text-blue-700" />
                          <span className="truncate font-medium text-slate-900">{panCardFile?.name}</span>
                          <span className="shrink-0 text-slate-500">{panCardFile ? `${(panCardFile.size / 1024).toFixed(0)} KB` : ""}</span>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={clearNewPanCard} className="text-slate-700 hover:bg-blue-50"><X className="mr-1 h-3.5 w-3.5" />Remove</Button>
                      </div>
                      <img src={newPanPreviewUrl} alt="New PAN card preview" className="mx-auto max-h-48 max-w-full rounded border border-blue-200/80 bg-white object-contain" />
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-blue-200/80 p-3">
                      <div className="flex min-h-24 items-center justify-center overflow-hidden rounded-md bg-blue-50/30 p-2 mb-3">
                        {panLoading ? (
                          <span className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading current document...</span>
                        ) : currentPanUrl ? (
                          <img src={currentPanUrl} alt="Current PAN card" className="max-h-28 max-w-full object-contain" />
                        ) : salesperson.has_pan_card ? (
                          <span className="text-xs text-slate-500">Current PAN card uploaded</span>
                        ) : (
                          <span className="text-xs text-slate-500">No PAN card uploaded</span>
                        )}
                      </div>
                      <label htmlFor="pan_card" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-blue-200/80 bg-white px-3 py-3 text-center transition hover:bg-blue-50">
                        <Upload className="h-5 w-5 text-slate-400" />
                        <span className="text-xs font-medium text-slate-900">Choose replacement image</span>
                        <span className="text-[11px] text-slate-500">JPG or PNG · Max 2 MB</span>
                        <Input id="pan_card" type="file" accept="image/jpeg,image/png" onChange={handlePanCardChange} className="hidden" />
                      </label>
                    </div>
                  )}
                  {errors.pan_card && <p className="mt-1 text-xs text-destructive">{errors.pan_card}</p>}
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-slate-900">E-sign document</p>
                      <p className="text-[11px] text-slate-500">Existing document can be retained or replaced with a JPG/PNG up to 2 MB.</p>
                    </div>
                    {salesperson.has_e_sign && !eSignFile && <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">Already uploaded</Badge>}
                  </div>
                  {newESignPreviewUrl ? (
                    <div className="rounded-lg border border-blue-200/80 bg-blue-50/20 p-3">
                      <div className="flex items-center justify-between gap-3 pb-2">
                        <div className="flex min-w-0 items-center gap-2 text-xs">
                          <FileImage className="h-4 w-4 shrink-0 text-blue-700" />
                          <span className="truncate font-medium text-slate-900">{eSignFile?.name}</span>
                          <span className="shrink-0 text-slate-500">{eSignFile ? `${(eSignFile.size / 1024).toFixed(0)} KB` : ""}</span>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={clearNewESign} className="text-slate-700 hover:bg-blue-50"><X className="mr-1 h-3.5 w-3.5" />Remove</Button>
                      </div>
                      <img src={newESignPreviewUrl} alt="New e-sign preview" className="mx-auto max-h-48 max-w-full rounded border border-blue-200/80 bg-white object-contain" />
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-blue-200/80 p-3">
                      <div className="flex min-h-24 items-center justify-center overflow-hidden rounded-md bg-blue-50/30 p-2 mb-3">
                        {eSignLoading ? (
                          <span className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading current document...</span>
                        ) : currentESignUrl ? (
                          <img src={currentESignUrl} alt="Current e-sign" className="max-h-28 max-w-full object-contain" />
                        ) : salesperson.has_e_sign ? (
                          <span className="text-xs text-slate-500">Current e-sign uploaded</span>
                        ) : (
                          <span className="text-xs text-slate-500">No e-sign uploaded</span>
                        )}
                      </div>
                      <label htmlFor="e_sign" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-blue-200/80 bg-white px-3 py-3 text-center transition hover:bg-blue-50">
                        <Upload className="h-5 w-5 text-slate-400" />
                        <span className="text-xs font-medium text-slate-900">Choose replacement image</span>
                        <span className="text-[11px] text-slate-500">JPG or PNG · Max 2 MB</span>
                        <Input id="e_sign" type="file" accept="image/jpeg,image/png" onChange={handleESignChange} className="hidden" />
                      </label>
                    </div>
                  )}
                  {errors.e_sign && <p className="mt-1 text-xs text-destructive">{errors.e_sign}</p>}
                </div>
              </div>
            </Section>

            {showWarning && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-amber-950">This status change will end active branch mappings.</p>
                    <p className="text-xs text-amber-800">Changing this SP from Active to {formData.status} will close all currently active branch mappings.</p>
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-amber-950">
                      <input type="checkbox" checked={warningConfirmed} onChange={(e) => setWarningConfirmed(e.target.checked)} className="h-4 w-4 rounded border-amber-400" />
                      I understand and want to proceed.
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="sticky bottom-0 border-t border-blue-100 bg-blue-50/40 px-5 py-3 sm:px-6">
            <div className="mr-auto hidden items-center gap-1.5 text-[11px] text-slate-500 sm:flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-700" />
              Changes are saved to the SP record
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading} className="border-blue-200 text-slate-800 hover:bg-blue-50">Cancel</Button>
            <Button type="submit" size="sm" disabled={loading || (showWarning && !warningConfirmed)} className="bg-blue-700 text-white hover:bg-blue-800">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {loading ? "Saving changes..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
