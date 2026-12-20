"use client";

import { useState } from "react";
import api from "@/lib/axios";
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

interface SPCreateModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function SPCreateModal({ onClose, onSuccess }: SPCreateModalProps) {
  const [formData, setFormData] = useState({
    sp_unique_id: '',
    sp_name: '',
    irdai_urn: '',
    certificate_expiry_date: '',
    mobile_number: '',
    email_id: '',
    status: 'Active' as 'Active' | 'Inactive' | 'Exited',
    effective_date: '',
    pan_number: '',
    aadhaar_number: '',
  });
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.sp_unique_id.trim()) {
      newErrors.sp_unique_id = 'SP Unique ID is required';
    }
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
    }
    if (!formData.mobile_number.trim()) {
      newErrors.mobile_number = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile_number)) {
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
    if (!formData.pan_number.trim()) {
      newErrors.pan_number = 'PAN number is required';
    } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan_number.toUpperCase())) {
      newErrors.pan_number = 'Invalid PAN format. Expected: ABCDE1234F';
    }
    if (!formData.aadhaar_number.trim()) {
      newErrors.aadhaar_number = 'Aadhaar number is required';
    } else if (!/^\d{12}$/.test(formData.aadhaar_number)) {
      newErrors.aadhaar_number = 'Aadhaar number must be exactly 12 digits';
    }
    if (selectedBranches.length === 0) {
      newErrors.branches = 'At least one branch is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/salespersons/', {
        ...formData,
        pan_number: formData.pan_number.toUpperCase(),
        branches: selectedBranches,
      });
      toast.success('Sales Person created successfully');
      onSuccess();
    } catch (error: any) {
      console.error('Error creating salesperson:', error);
      if (error.response?.data) {
        const apiErrors: Record<string, string> = {};
        Object.keys(error.response.data).forEach((key) => {
          apiErrors[key] = Array.isArray(error.response.data[key])
            ? error.response.data[key][0]
            : error.response.data[key];
        });
        setErrors(apiErrors);
        toast.error('Failed to create sales person');
      } else {
        toast.error('Failed to create sales person');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto]">
        <DialogHeader>
          <DialogTitle>Create Sales Person</DialogTitle>
          <DialogDescription>
            Add a new sales person to the system with branch mappings.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sp_unique_id">SP Unique ID *</Label>
                <Input
                  id="sp_unique_id"
                  value={formData.sp_unique_id}
                  onChange={(e) => setFormData({ ...formData, sp_unique_id: e.target.value })}
                  className={errors.sp_unique_id ? 'border-red-500' : ''}
                />
                {errors.sp_unique_id && (
                  <p className="text-sm text-red-500 mt-1">{errors.sp_unique_id}</p>
                )}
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

            <div className="grid grid-cols-2 gap-4">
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
              <div>
                <Label htmlFor="pan_number">PAN Number *</Label>
                <Input
                  id="pan_number"
                  value={formData.pan_number}
                  onChange={(e) => setFormData({ ...formData, pan_number: e.target.value.toUpperCase() })}
                  className={errors.pan_number ? 'border-red-500' : ''}
                />
                {errors.pan_number && (
                  <p className="text-sm text-red-500 mt-1">{errors.pan_number}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="aadhaar_number">Aadhaar Number *</Label>
              <Input
                id="aadhaar_number"
                value={formData.aadhaar_number}
                onChange={(e) => setFormData({ ...formData, aadhaar_number: e.target.value })}
                className={errors.aadhaar_number ? 'border-red-500' : ''}
              />
              {errors.aadhaar_number && (
                <p className="text-sm text-red-500 mt-1">{errors.aadhaar_number}</p>
              )}
            </div>

            <div>
              <Label>Branches *</Label>
              <BranchSelect
                selectedBranches={selectedBranches}
                onBranchesChange={setSelectedBranches}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
