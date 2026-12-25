"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { salespersonsApi } from "@/lib/api";
import { SalesPerson } from "@/types/salesperson";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Eye, Pencil, Trash2, ChevronLeft, ChevronRight, FileImage } from "lucide-react";
import { toast } from "sonner";
import SPCreateModal from "@/components/SPCreateModal";
import SPDetailModal from "@/components/SPDetailModal";
import SPEditModal from "@/components/SPEditModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function SalesPersonsPage() {
  const { isAuthenticated, hasPermission } = useAuth();
  const [salespersons, setSalespersons] = useState<SalesPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [branchFilter, setBranchFilter] = useState<string>("");
  const [irdaiUrnFilter, setIrdaiUrnFilter] = useState("");
  const [certExpiryFrom, setCertExpiryFrom] = useState("");
  const [certExpiryTo, setCertExpiryTo] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedSP, setSelectedSP] = useState<SalesPerson | null>(null);
  const [spToDelete, setSpToDelete] = useState<SalesPerson | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [panPreviewOpen, setPanPreviewOpen] = useState(false);
  const [panPreviewUrl, setPanPreviewUrl] = useState<string | null>(null);
  const [panPreviewLoading, setPanPreviewLoading] = useState(false);

  const canCreate = hasPermission('add_salesperson');
  const canEdit = hasPermission('change_salesperson');
  const canDelete = hasPermission('delete_salesperson');

  const fetchSalesPersons = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        page_size: pageSize,
      };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (branchFilter) params.branch = branchFilter;
      if (irdaiUrnFilter) params.irdai_urn = irdaiUrnFilter;
      if (certExpiryFrom) params.certificate_expiry_date__gte = certExpiryFrom;
      if (certExpiryTo) params.certificate_expiry_date__lte = certExpiryTo;
      if (effectiveFrom) params.effective_date__gte = effectiveFrom;
      if (effectiveTo) params.effective_date__lte = effectiveTo;

      const response = await salespersonsApi.list(params);
      setSalespersons(response.results);
      setTotalCount(response.count);
    } catch (error) {
      console.error('Error fetching salespersons:', error);
      toast.error('Failed to fetch salespersons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSalesPersons();
    }
  }, [isAuthenticated, searchTerm, statusFilter, branchFilter, irdaiUrnFilter, certExpiryFrom, certExpiryTo, effectiveFrom, effectiveTo, page, pageSize]);

  const handleView = async (sp: SalesPerson) => {
    try {
      const response = await salespersonsApi.get(sp.id);
      setSelectedSP(response);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error fetching salesperson details:', error);
      toast.error('Failed to fetch salesperson details');
    }
  };

  const handleEdit = async (sp: SalesPerson) => {
    try {
      const response = await salespersonsApi.get(sp.id);
      setSelectedSP(response);
      setShowEditModal(true);
    } catch (error) {
      console.error('Error fetching salesperson details:', error);
      toast.error('Failed to fetch salesperson details');
    }
  };

  const handleDelete = async () => {
    if (!spToDelete) return;

    setDeleting(true);
    try {
      await salespersonsApi.delete(spToDelete.id);
      toast.success('Sales Person deleted successfully');
      setShowDeleteModal(false);
      setSpToDelete(null);
      fetchSalesPersons();
    } catch (error) {
      console.error('Error deleting salesperson:', error);
      toast.error('Failed to delete sales person');
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteModal = (sp: SalesPerson) => {
    setSpToDelete(sp);
    setShowDeleteModal(true);
  };

  const handlePanPreview = async (sp: SalesPerson) => {
    if (!sp.has_pan_card) {
      toast.error('No PAN card uploaded');
      return;
    }

    setPanPreviewLoading(true);
    try {
      const blob = await salespersonsApi.downloadPanCard(sp.id);
      const url = window.URL.createObjectURL(blob);
      setPanPreviewUrl(url);
      setPanPreviewOpen(true);
    } catch (error) {
      console.error('Error fetching PAN card:', error);
      toast.error('Failed to load PAN card');
    } finally {
      setPanPreviewLoading(false);
    }
  };

  const closePanPreview = () => {
    if (panPreviewUrl) {
      window.URL.revokeObjectURL(panPreviewUrl);
      setPanPreviewUrl(null);
    }
    setPanPreviewOpen(false);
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

  if (!isAuthenticated) {
    return <div className="p-8">Please login to view salespersons.</div>;
  }

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Sales Person Master</h1>
        {canCreate && (
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Sales Person
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by SP ID, First Name, Last Name, URN, Email, Mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Exited">Exited</option>
            </select>
            <Input
              placeholder="Filter by Branch Name"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
            />
            <Input
              placeholder="Filter by IRDAI URN"
              value={irdaiUrnFilter}
              onChange={(e) => setIrdaiUrnFilter(e.target.value)}
            />
            <Input
              type="date"
              placeholder="Certificate Expiry From"
              value={certExpiryFrom}
              onChange={(e) => setCertExpiryFrom(e.target.value)}
            />
            <Input
              type="date"
              placeholder="Certificate Expiry To"
              value={certExpiryTo}
              onChange={(e) => setCertExpiryTo(e.target.value)}
            />
            <Input
              type="date"
              placeholder="Effective Date From"
              value={effectiveFrom}
              onChange={(e) => setEffectiveFrom(e.target.value)}
            />
            <Input
              type="date"
              placeholder="Effective Date To"
              value={effectiveTo}
              onChange={(e) => setEffectiveTo(e.target.value)}
            />
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("");
                setBranchFilter("");
                setIrdaiUrnFilter("");
                setCertExpiryFrom("");
                setCertExpiryTo("");
                setEffectiveFrom("");
                setEffectiveTo("");
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sr No</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>SP Name</TableHead>
                <TableHead>Employee No</TableHead>
                <TableHead>Training ID</TableHead>
                <TableHead>URN No</TableHead>
                <TableHead>Valid Upto Date</TableHead>
                <TableHead>Email id</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Aadhar Number</TableHead>
                <TableHead>PAN Number</TableHead>
                <TableHead>PAN Signature</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salespersons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} className="text-center py-8">
                    No salespersons found
                  </TableCell>
                </TableRow>
              ) : (
                salespersons.map((sp, index) => (
                  <TableRow key={sp.id}>
                    <TableCell className="font-medium">{((page - 1) * pageSize) + index + 1}</TableCell>
                    <TableCell>{sp.current_working_branch || '-'}</TableCell>
                    <TableCell className="font-medium">{sp.sp_name || `${sp.first_name} ${sp.middle_name || ''} ${sp.last_name}`.trim()}</TableCell>
                    <TableCell>{sp.sp_unique_id}</TableCell>
                    <TableCell>{sp.training_id || '-'}</TableCell>
                    <TableCell>{sp.irdai_urn}</TableCell>
                    <TableCell>{new Date(sp.certificate_expiry_date).toLocaleDateString()}</TableCell>
                    <TableCell>{sp.email_id}</TableCell>
                    <TableCell>{sp.mobile_number}</TableCell>
                    <TableCell>{sp.aadhaar_number}</TableCell>
                    <TableCell>{sp.pan_number}</TableCell>
                    <TableCell>
                      {sp.has_pan_card ? (
                        <button
                          onClick={() => handlePanPreview(sp)}
                          className="cursor-pointer hover:opacity-80 transition-opacity"
                          title="Click to view PAN card"
                        >
                          <FileImage className="h-5 w-5 text-blue-600" />
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">N/A</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleView(sp)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(sp)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDeleteModal(sp)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount}
              </div>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="border rounded-md px-3 py-1 text-sm"
              >
                <option value="10">10 per page</option>
                <option value="25">25 per page</option>
                <option value="50">50 per page</option>
                <option value="100">100 per page</option>
              </select>
            </div>
            {totalPages > 1 && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="flex items-center px-2">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </>
      )}

      {showCreateModal && (
        <SPCreateModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchSalesPersons();
          }}
        />
      )}

      {showDetailModal && selectedSP && (
        <SPDetailModal
          salesperson={selectedSP}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedSP(null);
          }}
        />
      )}

      {showEditModal && selectedSP && (
        <SPEditModal
          salesperson={selectedSP}
          onClose={() => {
            setShowEditModal(false);
            setSelectedSP(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setSelectedSP(null);
            fetchSalesPersons();
          }}
        />
      )}

      {showDeleteModal && spToDelete && (
        <DeleteConfirmModal
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onConfirm={handleDelete}
          title="Delete Sales Person"
          description="Are you sure you want to delete this sales person? This action cannot be undone."
          itemName={`${spToDelete.sp_unique_id} - ${spToDelete.sp_name || `${spToDelete.first_name} ${spToDelete.middle_name || ''} ${spToDelete.last_name}`.trim()}`}
          loading={deleting}
        />
      )}

      <Dialog open={panPreviewOpen} onOpenChange={closePanPreview}>
        <DialogContent className="max-w-4xl">
          <div className="flex flex-col items-center">
            {panPreviewLoading ? (
              <div className="text-center py-8">Loading PAN card...</div>
            ) : panPreviewUrl ? (
              <img
                src={panPreviewUrl}
                alt="PAN Card"
                className="max-w-full max-h-[85vh] object-contain"
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
