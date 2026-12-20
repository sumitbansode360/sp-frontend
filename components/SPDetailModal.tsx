"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SalesPerson } from "@/types/salesperson";

interface SPDetailModalProps {
  salesperson: SalesPerson;
  onClose: () => void;
}

export default function SPDetailModal({ salesperson, onClose }: SPDetailModalProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Active':
        return 'default';
      case 'Inactive':
        return 'secondary';
      case 'Exited':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto]">
        <DialogHeader>
          <DialogTitle>Sales Person Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">SP Unique ID</p>
              <p className="text-lg font-semibold">{salesperson.sp_unique_id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">SP Name</p>
              <p className="text-lg font-semibold">{salesperson.sp_name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">IRDAI URN</p>
              <p className="text-lg">{salesperson.irdai_urn}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <Badge variant={getStatusBadgeVariant(salesperson.status)}>
                {salesperson.status}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Mobile Number</p>
              <p className="text-lg">{salesperson.mobile_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email ID</p>
              <p className="text-lg">{salesperson.email_id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Effective Date</p>
              <p className="text-lg">{new Date(salesperson.effective_date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Certificate Expiry Date</p>
              <p className="text-lg">{new Date(salesperson.certificate_expiry_date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">PAN Number</p>
              <p className="text-lg">{salesperson.pan_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Aadhaar Number</p>
              <p className="text-lg">{salesperson.aadhaar_number}</p>
            </div>
          </div>

          {/* Branch Mappings */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Branch Mappings</h3>
            {salesperson.branch_mappings && salesperson.branch_mappings.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Branch Name</TableHead>
                    <TableHead>Effective From</TableHead>
                    <TableHead>Effective To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesperson.branch_mappings.map((mapping) => (
                    <TableRow key={mapping.id}>
                      <TableCell className="font-medium">{mapping.branch_name}</TableCell>
                      <TableCell>{new Date(mapping.effective_from).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {mapping.effective_to
                          ? new Date(mapping.effective_to).toLocaleDateString()
                          : 'Present'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={mapping.status === 'Active' ? 'default' : 'secondary'}>
                          {mapping.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-gray-500">No branch mappings found</p>
            )}
          </div>

          {/* Audit Information */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="text-sm">{new Date(salesperson.created_at).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Updated At</p>
              <p className="text-sm">{new Date(salesperson.updated_at).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
