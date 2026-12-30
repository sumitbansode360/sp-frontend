
"use client";

import { useEffect, useState } from "react";
import { salespersonsApi } from "@/lib/api";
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
import { toast } from "sonner";
import BranchSelect, { WorkingBranchSelect } from "@/components/BranchSelect";
import { Upload } from "lucide-react";

interface SPCreateModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function SPCreateModal({
  onClose,
  onSuccess,
}: SPCreateModalProps) {
  const [formData, setFormData] = useState({
    sp_unique_id: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    irdai_urn: "",
    certificate_expiry_date: "",
    mobile_number: "",
    email_id: "",
    status: "Active" as "Active" | "Inactive" | "Exited",
    effective_date: new Date().toISOString().split("T")[0],
    pan_number: "",
    aadhaar_number: "",
    current_working_branch: "",
  });

  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [panCardFile, setPanCardFile] = useState<File | null>(null);
  const [panPreviewUrl, setPanPreviewUrl] = useState<string | null>(null);
  const [eSignFile, setESignFile] = useState<File | null>(null);
  const [eSignPreviewUrl, setESignPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (panPreviewUrl) URL.revokeObjectURL(panPreviewUrl);
      if (eSignPreviewUrl) URL.revokeObjectURL(eSignPreviewUrl);
    };
  }, [panPreviewUrl, eSignPreviewUrl]);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.sp_unique_id.trim()) {
      newErrors.sp_unique_id = "SP Unique ID is required";
    }

    if (!formData.first_name.trim()) {
      newErrors.first_name = "First Name is required";
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = "Last Name is required";
    }

    if (!formData.irdai_urn.trim()) {
      newErrors.irdai_urn = "IRDAI URN is required";
    } else if (!/^[a-zA-Z0-9]+$/.test(formData.irdai_urn)) {
      newErrors.irdai_urn = "IRDAI URN must be alphanumeric only";
    }

    if (!formData.certificate_expiry_date) {
      newErrors.certificate_expiry_date =
        "Certificate expiry date is required";
    } else {
      const expiryDate = new Date(formData.certificate_expiry_date);
      const effectiveDate = new Date(formData.effective_date);
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      if (expiryDate < effectiveDate) {
        newErrors.certificate_expiry_date =
          "Certificate expiry date cannot be earlier than effective date";
      }

      if (formData.status === "Active" && expiryDate < today) {
        newErrors.certificate_expiry_date =
          "Certificate expiry date must be today or in the future for Active SPs";
      }
    }

    if (!formData.mobile_number.trim()) {
      newErrors.mobile_number = "Mobile number is required";
    } else if (!/^[0-9]{10}$/.test(formData.mobile_number)) {
      newErrors.mobile_number = "Mobile number must be exactly 10 digits";
    }

    if (!formData.email_id.trim()) {
      newErrors.email_id = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_id)) {
      newErrors.email_id = "Invalid email format";
    }

    if (!formData.current_working_branch.trim()) {
      newErrors.current_working_branch = "Working branch is required";
    }

    if (!formData.effective_date) {
      newErrors.effective_date = "Effective date is required";
    }

    if (!formData.pan_number.trim()) {
      newErrors.pan_number = "PAN number is required";
    } else if (
      !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.pan_number.toUpperCase())
    ) {
      newErrors.pan_number = "Invalid PAN format. Expected: ABCDE1234F";
    }

    if (!formData.aadhaar_number.trim()) {
      newErrors.aadhaar_number = "Aadhaar number is required";
    } else if (!/^[0-9]{12}$/.test(formData.aadhaar_number)) {
      newErrors.aadhaar_number = "Aadhaar number must be exactly 12 digits";
    }

    if (selectedBranches.length === 0) {
      newErrors.branches = "At least one branch is required";
    }

    if (formData.status !== "Active") {
      newErrors.status = "A new SP must be Active";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePanCardChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        pan_card: "Only JPG and PNG files are allowed",
      }));
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        pan_card: "File size must be 2MB or less",
      }));
      e.target.value = "";
      return;
    }

    if (panPreviewUrl) URL.revokeObjectURL(panPreviewUrl);

    setPanCardFile(file);
    setErrors((prev) => ({ ...prev, pan_card: "" }));
    setPanPreviewUrl(URL.createObjectURL(file));
  };

  const handlePanCardCancel = () => {
    setPanCardFile(null);

    if (panPreviewUrl) {
      URL.revokeObjectURL(panPreviewUrl);
      setPanPreviewUrl(null);
    }
  };

  const handleESignChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        e_sign: "Only JPG and PNG files are allowed",
      }));
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        e_sign: "File size must be 2MB or less",
      }));
      e.target.value = "";
      return;
    }

    if (eSignPreviewUrl) URL.revokeObjectURL(eSignPreviewUrl);

    setESignFile(file);
    setErrors((prev) => ({ ...prev, e_sign: "" }));
    setESignPreviewUrl(URL.createObjectURL(file));
  };

  const handleESignCancel = () => {
    setESignFile(null);

    if (eSignPreviewUrl) {
      URL.revokeObjectURL(eSignPreviewUrl);
      setESignPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const payload: Record<string, unknown> = {
        sp_unique_id: formData.sp_unique_id.trim(),
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name.trim() || null,
        last_name: formData.last_name.trim(),
        irdai_urn: formData.irdai_urn.trim().toUpperCase(),
        certificate_expiry_date: formData.certificate_expiry_date,
        effective_date: formData.effective_date,
        mobile_number: formData.mobile_number.trim(),
        email_id: formData.email_id.trim(),
        status: formData.status,
        pan_number: formData.pan_number.trim().toUpperCase(),
        aadhaar_number: formData.aadhaar_number.trim(),
        branches: selectedBranches,
        current_working_branch: formData.current_working_branch,
      };

      if (panCardFile) {
        payload.pan_card = panCardFile;
      }

      if (eSignFile) {
        payload.e_sign = eSignFile;
      }

      await salespersonsApi.create(payload);

      toast.success("Sales Person created successfully");
      onSuccess();
    } catch (error: unknown) {
      console.error("Error creating salesperson:", error);

      const apiError = error as {
        response?: {
          data?: Record<string, unknown>;
        };
      };

      if (apiError.response?.data) {
        const apiErrors: Record<string, string> = {};

        Object.entries(apiError.response.data).forEach(([key, value]) => {
          apiErrors[key] = Array.isArray(value)
            ? String(value[0])
            : String(value);
        });

        setErrors(apiErrors);
      }

      toast.error("Failed to create sales person");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    errors[field]
      ? "border-red-500 border-blue-200/90 bg-white focus-visible:ring-blue-600"
      : "border-blue-200/90 bg-white focus-visible:ring-blue-600";

  const labelClass = "text-xs font-medium text-slate-600";

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-slate-900">
            Create Sales Person
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            Add a new sales person to the system with branch mappings.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-3 py-2">

            {/* SP Unique ID and First Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sp_unique_id" className={labelClass}>
                  SP Unique ID / Employee No *
                </Label>
                <Input
                  id="sp_unique_id"
                  value={formData.sp_unique_id}
                  onChange={(e) => updateField("sp_unique_id", e.target.value)}
                  className={inputClass("sp_unique_id")}
                />
                {errors.sp_unique_id && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.sp_unique_id}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="first_name" className={labelClass}>
                  First Name *
                </Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => updateField("first_name", e.target.value)}
                  className={inputClass("first_name")}
                />
                {errors.first_name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.first_name}
                  </p>
                )}
              </div>
            </div>

            {/* Middle Name and Last Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="middle_name" className={labelClass}>
                  Middle Name (Optional)
                </Label>
                <Input
                  id="middle_name"
                  value={formData.middle_name}
                  onChange={(e) => updateField("middle_name", e.target.value)}
                  className={inputClass("middle_name")}
                />
                {errors.middle_name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.middle_name}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="last_name" className={labelClass}>
                  Last Name *
                </Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => updateField("last_name", e.target.value)}
                  className={inputClass("last_name")}
                />
                {errors.last_name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.last_name}
                  </p>
                )}
              </div>
            </div>

            {/* IRDAI URN and Mobile Number */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="irdai_urn" className={labelClass}>
                  IRDAI URN *
                </Label>
                <Input
                  id="irdai_urn"
                  value={formData.irdai_urn}
                  onChange={(e) =>
                    updateField("irdai_urn", e.target.value.toUpperCase())
                  }
                  className={inputClass("irdai_urn")}
                />
                {errors.irdai_urn && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.irdai_urn}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="mobile_number" className={labelClass}>
                  Mobile Number *
                </Label>
                <Input
                  id="mobile_number"
                  value={formData.mobile_number}
                  onChange={(e) =>
                    updateField("mobile_number", e.target.value)
                  }
                  className={inputClass("mobile_number")}
                />
                {errors.mobile_number && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.mobile_number}
                  </p>
                )}
              </div>
            </div>

            {/* Email ID */}
            <div>
              <Label htmlFor="email_id" className={labelClass}>
                Email ID *
              </Label>
              <Input
                id="email_id"
                type="email"
                value={formData.email_id}
                onChange={(e) => updateField("email_id", e.target.value)}
                className={inputClass("email_id")}
              />
              {errors.email_id && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.email_id}
                </p>
              )}
            </div>

            {/* Working Branch and Branch Mapping */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={labelClass}>Working Branch *</Label>
                <WorkingBranchSelect
                  value={formData.current_working_branch}
                  onChange={(branchName) => {
                    updateField("current_working_branch", branchName);
                  }}
                  error={errors.current_working_branch}
                />
              </div>

              <div>
                <Label className={labelClass}>Branch Mapping *</Label>
                <BranchSelect
                  selectedBranches={selectedBranches}
                  onBranchesChange={(branches) => {
                    setSelectedBranches(branches);
                    setErrors((prev) => ({ ...prev, branches: "" }));
                  }}
                />
                {errors.branches && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.branches}
                  </p>
                )}
              </div>
            </div>

            {/* Effective Date and Certificate Expiry Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="effective_date" className={labelClass}>
                  Effective Date *
                </Label>
                <Input
                  id="effective_date"
                  type="date"
                  value={formData.effective_date}
                  onChange={(e) =>
                    updateField("effective_date", e.target.value)
                  }
                  className={inputClass("effective_date")}
                />
                {errors.effective_date && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.effective_date}
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor="certificate_expiry_date"
                  className={labelClass}
                >
                  Certificate Expiry Date *
                </Label>
                <Input
                  id="certificate_expiry_date"
                  type="date"
                  value={formData.certificate_expiry_date}
                  onChange={(e) =>
                    updateField("certificate_expiry_date", e.target.value)
                  }
                  className={inputClass("certificate_expiry_date")}
                />
                {errors.certificate_expiry_date && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.certificate_expiry_date}
                  </p>
                )}
              </div>
            </div>

            {/* PAN Number and Aadhaar Number */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pan_number" className={labelClass}>
                  PAN Number *
                </Label>
                <Input
                  id="pan_number"
                  value={formData.pan_number}
                  onChange={(e) =>
                    updateField("pan_number", e.target.value.toUpperCase())
                  }
                  className={inputClass("pan_number")}
                />
                {errors.pan_number && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.pan_number}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="aadhaar_number" className={labelClass}>
                  Aadhaar Number *
                </Label>
                <Input
                  id="aadhaar_number"
                  value={formData.aadhaar_number}
                  onChange={(e) =>
                    updateField("aadhaar_number", e.target.value)
                  }
                  className={inputClass("aadhaar_number")}
                />
                {errors.aadhaar_number && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.aadhaar_number}
                  </p>
                )}
              </div>
            </div>

            {/* PAN Card and E-Sign Upload */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pan_card" className={labelClass}>
                  PAN Card Image (Optional)
                </Label>

                {panPreviewUrl ? (
                  <div className="mt-2 rounded-lg border border-blue-200/80 bg-blue-50/20 p-3">
                    <img
                      src={panPreviewUrl}
                      alt="PAN Card Preview"
                      className="mx-auto max-h-48 max-w-full object-contain"
                    />

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-slate-500">
                        {panCardFile?.name} (
                        {panCardFile
                          ? (panCardFile.size / 1024).toFixed(1)
                          : 0}{" "}
                        KB)
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handlePanCardCancel}
                        className="border-blue-200 text-slate-800 hover:bg-blue-50"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 flex items-center gap-2">
                    <Input
                      id="pan_card"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={handlePanCardChange}
                      className={inputClass("pan_card")}
                    />
                    <Upload className="h-4 w-4 shrink-0 text-slate-400" />
                  </div>
                )}

                {errors.pan_card && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.pan_card}
                  </p>
                )}

                <p className="mt-1 text-xs text-slate-500">
                  Max file size: 2MB. Formats: JPG, PNG
                </p>
              </div>

              <div>
                <Label htmlFor="e_sign" className={labelClass}>
                  E-Sign Image (Optional)
                </Label>

                {eSignPreviewUrl ? (
                  <div className="mt-2 rounded-lg border border-blue-200/80 bg-blue-50/20 p-3">
                    <img
                      src={eSignPreviewUrl}
                      alt="E-Sign Preview"
                      className="mx-auto max-h-48 max-w-full object-contain"
                    />

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-slate-500">
                        {eSignFile?.name} (
                        {eSignFile
                          ? (eSignFile.size / 1024).toFixed(1)
                          : 0}{" "}
                        KB)
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleESignCancel}
                        className="border-blue-200 text-slate-800 hover:bg-blue-50"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 flex items-center gap-2">
                    <Input
                      id="e_sign"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={handleESignChange}
                      className={inputClass("e_sign")}
                    />
                    <Upload className="h-4 w-4 shrink-0 text-slate-400" />
                  </div>
                )}

                {errors.e_sign && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.e_sign}
                  </p>
                )}

                <p className="mt-1 text-xs text-slate-500">
                  Max file size: 2MB. Formats: JPG, PNG
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-blue-200 text-slate-800 hover:bg-blue-50"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-700 text-white hover:bg-blue-800"
            >
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
