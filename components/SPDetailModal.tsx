"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SalesPerson } from "@/types/salesperson";
import { salespersonsApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface SPDetailModalProps {
  salesperson: SalesPerson;
  onClose: () => void;
}

export default function SPDetailModal({ salesperson, onClose }: SPDetailModalProps) {
  const { hasPermission } = useAuth();
  const [downloadingPan, setDownloadingPan] = useState(false);

  const canViewPanCard = hasPermission('view_pan_card');

  const handleDownloadPanCard = async () => {
    if (!canViewPanCard) {
      toast.error('You do not have permission to view PAN cards');
      return;
    }

    setDownloadingPan(true);
    try {
      const blob = await salespersonsApi.downloadPanCard(salesperson.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pan_card_${salesperson.sp_unique_id}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('PAN card downloaded successfully');
    } catch (error) {
      console.error('Error downloading PAN card:', error);
      toast.error('Failed to download PAN card');
    } finally {
      setDownloadingPan(false);
    }
  };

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
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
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
              <p className="text-sm font-medium text-gray-500">Full Name</p>
              <p className="text-lg font-semibold">{salesperson.sp_name || `${salesperson.first_name} ${salesperson.middle_name || ''} ${salesperson.last_name}`.trim()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">First Name</p>
              <p className="text-lg font-semibold">{salesperson.first_name || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Middle Name</p>
              <p className="text-lg">{salesperson.middle_name || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Last Name</p>
              <p className="text-lg font-semibold">{salesperson.last_name || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Training ID</p>
              <p className="text-lg">{salesperson.training_id || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Working Branch</p>
              <p className="text-lg">{salesperson.current_working_branch || '-'}</p>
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

          {/* PAN Card Section */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-500">PAN Card</p>
              <p className="text-sm text-gray-600">
                {salesperson.has_pan_card ? 'PAN card uploaded' : 'No PAN card uploaded'}
              </p>
            </div>
            {salesperson.has_pan_card && canViewPanCard && (
              <Button
                onClick={handleDownloadPanCard}
                disabled={downloadingPan}
                variant="outline"
                size="sm"
              >
                {downloadingPan ? (
                  'Downloading...'
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Branch Mappings */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Branch Mapping History</h3>
              <Link href={`/salespersons/${salesperson.id}/mappings`}>
                <Button variant="ghost" size="sm">
                  View All
                  <ExternalLink className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
            {salesperson.branch_mappings && salesperson.branch_mappings.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Branch Name</TableHead>
                    <TableHead>Branch Code</TableHead>
                    <TableHead>Effective From</TableHead>
                    <TableHead>Effective To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesperson.branch_mappings.slice(0, 5).map((mapping) => (
                    <TableRow key={mapping.id}>
                      <TableCell className="font-medium">{mapping.branch_name}</TableCell>
                      <TableCell>{mapping.branch_code || '-'}</TableCell>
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
