"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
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

interface SPEditModalProps {
  salesperson: SalesPerson;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SPEditModal({ salesperson, onClose, onSuccess }: SPEditModalProps) {
  const [status, setStatus] = useState<'Active' | 'Inactive' | 'Exited'>(salesperson.status);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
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
    }
  }, [salesperson.branch_mappings]);

  useEffect(() => {
    // Show warning if changing from Active to Inactive/Exited
    if (salesperson.status === 'Active' && (status === 'Inactive' || status === 'Exited')) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
      setWarningConfirmed(false);
    }
  }, [status, salesperson.status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (showWarning && !warningConfirmed) {
      toast.error('Please confirm the warning before proceeding.');
      return;
    }

    if (status === 'Active' && selectedBranches.length === 0) {
      toast.error('At least one branch is required for Active status.');
      return;
    }

    setLoading(true);
    try {
      const payload: any = { status };
      // Only send branches if status is Active
      if (status === 'Active') {
        payload.branches = selectedBranches;
      }
      await api.patch(`/api/salespersons/${salesperson.id}/`, payload);
      toast.success('Sales Person updated successfully');
      onSuccess();
    } catch (error: any) {
      console.error('Error updating salesperson:', error);
      if (error.response?.data) {
        const errorDetail = error.response.data.detail || error.response.data;
        toast.error(typeof errorDetail === 'string' ? errorDetail : JSON.stringify(errorDetail));
      } else {
        toast.error('Failed to update sales person');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto]">
        <DialogHeader>
          <DialogTitle>Edit Sales Person</DialogTitle>
          <DialogDescription>
            Update status and branch mappings for {salesperson.sp_unique_id}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-6 py-4">
            {/* Status Change Section */}
            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full border rounded-md px-3 py-2 mt-1"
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

            {/* Branch Management Section */}
            {status === 'Active' && (
              <div>
                <Label>Branches</Label>
                <p className="text-sm text-gray-500 mb-2">
                  Manage branch mappings for this salesperson.
                </p>
                <BranchSelect
                  selectedBranches={selectedBranches}
                  onBranchesChange={setSelectedBranches}
                />
              </div>
            )}

            {status !== 'Active' && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <p className="text-sm text-gray-600">
                  Branch mappings will be ended when status changes to {status}.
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
