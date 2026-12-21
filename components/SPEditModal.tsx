"use client";

import { useState, useEffect } from "react";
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
import BranchSelect from "@/components/BranchSelect";
import { SalesPerson } from "@/types/salesperson";
import { Upload } from "lucide-react";

interface SPEditModalProps {
  salesperson: SalesPerson;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SPEditModal({ salesperson, onClose, onSuccess }: SPEditModalProps) {
  const [formData, setFormData] = useState({
    sp_name: salesperson.sp_name,
    irdai_urn: salesperson.irdai_urn,
    certificate_expiry_date: salesperson.certificate_expiry_date.split('T')[0],
    effective_date: salesperson.effective_date.split('T')[0],
    mobile_number: salesperson.mobile_number,
    email_id: salesperson.email_id,
    status: salesperson.status,
    pan_number: salesperson.pan_number, // Masked value
    aadhaar_number: salesperson.aadhaar_number, // Masked value
  });
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [panCardFile, setPanCardFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningConfirmed, setWarningConfirmed] = useState(false);

  useEffect(() => {
    // Extract active branches from the salesperson's branch_mappings
    if (salesperson.branch_mappings) {
      const activeBranches = salesperson.branch_mappings
        .filter((m: any) => m.status === 'Active')
        .map((m: any) => m.branch_name);
      setSelectedBranches(activeBranches);
    } else if (salesperson.branches) {
      setSelectedBranches(salesperson.branches);
    }
  }, [salesperson]);

  useEffect(() => {
    // Show warning if changing from Active to Inactive/Exited
    if (salesperson.status === 'Active' && (formData.status === 'Inactive' || formData.status === 'Exited')) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
      setWarningConfirmed(false);
    }
  }, [formData.status, salesperson.status]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.sp_name.trim()) {
      newErrors.sp_name = 'SP Name is required';
    }
    if (!formData.irdai_urn.trim()) {
      newErrors.irdai_urn = 'IRDAI URN is required';
    } else if (!/^[a-zA-Z0-9]+$/.test(formData.irdai_urn)) {
      newErrors.irdai_urn = 'IRDAI URN must be alphanumeric only';
    }
    if (!formData.certificate_expiry_date) {
      newErrors.certificate_expiry_date = 'Certificate expiry date is required';
    } else {
      const expiryDate = new Date(formData.certificate_expiry_date);
      const effectiveDate = new Date(formData.effective_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (expiryDate < effectiveDate) {
        newErrors.certificate_expiry_date = 'Certificate expiry date cannot be earlier than effective date';
      }
      if (formData.status === 'Active' && expiryDate < today) {
        newErrors.certificate_expiry_date = 'Certificate expiry date must be today or in the future for Active SPs';
      }
    }
    if (!formData.mobile_number.trim()) {
      newErrors.mobile_number = 'Mobile number is required';
    } else if (!/^[0-9]{10}$/.test(formData.mobile_number)) {
      newErrors.mobile_number = 'Mobile number must be exactly 10 digits';
    }
    if (!formData.email_id.trim()) {
      newErrors.email_id = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_id)) {
      newErrors.email_id = 'Invalid email format';
    }
    if (!formData.effective_date) {
      newErrors.effective_date = 'Effective date is required';
    }
    // PAN and Aadhaar - if masked value is sent back, treat as unchanged
    if (formData.pan_number && !formData.pan_number.startsWith('X')) {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.pan_number.toUpperCase())) {
        newErrors.pan_number = 'Invalid PAN format. Expected: ABCDE1234F';
      }
    }
    if (formData.aadhaar_number && !formData.aadhaar_number.startsWith('X')) {
      if (!/^[0-9]{12}$/.test(formData.aadhaar_number)) {
        newErrors.aadhaar_number = 'Aadhaar number must be exactly 12 digits';
      }
    }
    if (formData.status === 'Active' && selectedBranches.length === 0) {
      newErrors.branches = 'At least one branch is required for Active status';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePanCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        setErrors({ ...errors, pan_card: 'Only JPG and PNG files are allowed' });
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setErrors({ ...errors, pan_card: 'File size must be 2MB or less' });
        return;
      }
      setPanCardFile(file);
      setErrors({ ...errors, pan_card: '' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (showWarning && !warningConfirmed) {
      toast.error('Please confirm the warning before proceeding.');
      return;
    }

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        sp_name: formData.sp_name,
        irdai_urn: formData.irdai_urn,
        certificate_expiry_date: formData.certificate_expiry_date,
        effective_date: formData.effective_date,
        mobile_number: formData.mobile_number,
        email_id: formData.email_id,
        status: formData.status,
        branches: selectedBranches,
      };

      // Only include PAN/Aadhaar if they changed (not masked)
      if (formData.pan_number && !formData.pan_number.startsWith('X')) {
        payload.pan_number = formData.pan_number.toUpperCase();
      }
      if (formData.aadhaar_number && !formData.aadhaar_number.startsWith('X')) {
        payload.aadhaar_number = formData.aadhaar_number;
      }

      await salespersonsApi.update(salesperson.id, payload);

      // Upload PAN card if provided
      if (panCardFile) {
        await salespersonsApi.uploadPanCard(salesperson.id, panCardFile);
      }

      toast.success('Sales Person updated successfully');
      onSuccess();
    } catch (error: any) {
      console.error('Error updating salesperson:', error);
      if (error.response?.data) {
        const apiErrors: Record<string, string> = {};
        Object.keys(error.response.data).forEach((key) => {
          apiErrors[key] = Array.isArray(error.response.data[key])
            ? error.response.data[key][0]
            : error.response.data[key];
        });
        setErrors(apiErrors);
        toast.error('Failed to update sales person');
      } else {
        toast.error('Failed to update sales person');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Sales Person</DialogTitle>
          <DialogDescription>
            Update details for {salesperson.sp_unique_id}. SP Unique ID cannot be changed.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sp_unique_id">SP Unique ID</Label>
                <Input
                  id="sp_unique_id"
                  value={salesperson.sp_unique_id}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-muted-foreground mt-1">Cannot be changed</p>
              </div>
              <div>
                <Label htmlFor="sp_name">SP Name *</Label>
                <Input
                  id="sp_name"
                  value={formData.sp_name}
                  onChange={(e) => setFormData({ ...formData, sp_name: e.target.value })}
                  className={errors.sp_name ? 'border-red-500' : ''}
                />
                {errors.sp_name && (
                  <p className="text-sm text-red-500 mt-1">{errors.sp_name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="irdai_urn">IRDAI URN *</Label>
                <Input
                  id="irdai_urn"
                  value={formData.irdai_urn}
                  onChange={(e) => setFormData({ ...formData, irdai_urn: e.target.value.toUpperCase() })}
                  className={errors.irdai_urn ? 'border-red-500' : ''}
                />
                {errors.irdai_urn && (
                  <p className="text-sm text-red-500 mt-1">{errors.irdai_urn}</p>
                )}
              </div>
              <div>
                <Label htmlFor="mobile_number">Mobile Number *</Label>
                <Input
                  id="mobile_number"
                  value={formData.mobile_number}
                  onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                  className={errors.mobile_number ? 'border-red-500' : ''}
                />
                {errors.mobile_number && (
                  <p className="text-sm text-red-500 mt-1">{errors.mobile_number}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="email_id">Email ID *</Label>
              <Input
                id="email_id"
                type="email"
                value={formData.email_id}
                onChange={(e) => setFormData({ ...formData, email_id: e.target.value })}
                className={errors.email_id ? 'border-red-500' : ''}
              />
              {errors.email_id && (
                <p className="text-sm text-red-500 mt-1">{errors.email_id}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="status">Status *</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full border rounded-md px-3 py-2"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Exited">Exited</option>
                </select>

                {showWarning && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800 font-medium">
                      ⚠️ Warning: This will end all active branch mappings for this salesperson.
                    </p>
                    <label className="flex items-center mt-2">
                      <input
                        type="checkbox"
                        checked={warningConfirmed}
                        onChange={(e) => setWarningConfirmed(e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm text-yellow-800">I understand and want to proceed</span>
                    </label>
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="effective_date">Effective Date *</Label>
                <Input
                  id="effective_date"
                  type="date"
                  value={formData.effective_date}
                  onChange={(e) => setFormData({ ...formData, effective_date: e.target.value })}
                  className={errors.effective_date ? 'border-red-500' : ''}
                />
                {errors.effective_date && (
                  <p className="text-sm text-red-500 mt-1">{errors.effective_date}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="certificate_expiry_date">Certificate Expiry Date *</Label>
              <Input
                id="certificate_expiry_date"
                type="date"
                value={formData.certificate_expiry_date}
                onChange={(e) => setFormData({ ...formData, certificate_expiry_date: e.target.value })}
                className={errors.certificate_expiry_date ? 'border-red-500' : ''}
              />
              {errors.certificate_expiry_date && (
                <p className="text-sm text-red-500 mt-1">{errors.certificate_expiry_date}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pan_number">PAN Number</Label>
                <Input
                  id="pan_number"
                  value={formData.pan_number}
                  onChange={(e) => setFormData({ ...formData, pan_number: e.target.value.toUpperCase() })}
                  className={errors.pan_number ? 'border-red-500' : ''}
                />
                {errors.pan_number && (
                  <p className="text-sm text-red-500 mt-1">{errors.pan_number}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">Leave unchanged to keep existing value</p>
              </div>
              <div>
                <Label htmlFor="aadhaar_number">Aadhaar Number</Label>
                <Input
                  id="aadhaar_number"
                  value={formData.aadhaar_number}
                  onChange={(e) => setFormData({ ...formData, aadhaar_number: e.target.value })}
                  className={errors.aadhaar_number ? 'border-red-500' : ''}
                />
                {errors.aadhaar_number && (
                  <p className="text-sm text-red-500 mt-1">{errors.aadhaar_number}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">Leave unchanged to keep existing value</p>
              </div>
            </div>

            <div>
              <Label htmlFor="pan_card">Update PAN Card (Optional)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="pan_card"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handlePanCardChange}
                  className={errors.pan_card ? 'border-red-500' : ''}
                />
                <Upload className="h-4 w-4 text-gray-400" />
              </div>
              {errors.pan_card && (
                <p className="text-sm text-red-500 mt-1">{errors.pan_card}</p>
              )}
              {panCardFile && (
                <p className="text-sm text-muted-foreground mt-1">
                  Selected: {panCardFile.name} ({(panCardFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
              {salesperson.has_pan_card && !panCardFile && (
                <p className="text-xs text-muted-foreground mt-1">Current: PAN card already uploaded</p>
              )}
              <p className="text-xs text-muted-foreground">Max file size: 2MB. Formats: JPG, PNG</p>
            </div>

            {formData.status === 'Active' && (
              <div>
                <Label>Branches *</Label>
                <BranchSelect
                  selectedBranches={selectedBranches}
                  onBranchesChange={setSelectedBranches}
                />
                {errors.branches && (
                  <p className="text-sm text-red-500 mt-1">{errors.branches}</p>
                )}
              </div>
            )}

            {formData.status !== 'Active' && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <p className="text-sm text-gray-600">
                  Branch mappings will be ended when status changes to {formData.status}.
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || (showWarning && !warningConfirmed)}>
              {loading ? 'Updating...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
