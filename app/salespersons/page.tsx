"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { salespersonsApi } from "@/lib/api";
import { SalesPerson } from "@/types/salesperson";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus, Search, Eye, Pencil, Trash2, ChevronLeft, ChevronRight,
  FileImage, Download, SlidersHorizontal, RotateCcw, Users, Upload,
} from "lucide-react";
import { toast } from "sonner";
import SPCreateModal from "@/components/SPCreateModal";
import SPDetailModal from "@/components/SPDetailModal";
import SPEditModal from "@/components/SPEditModal";
import SPBulkUploadModal from "@/components/SPBulkUploadModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const csvCell = (value: unknown) => {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export default function SalesPersonsPage() {
  const { isAuthenticated, hasPermission } = useAuth();
  const [salespersons, setSalespersons] = useState<SalesPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedBranch, setDebouncedBranch] = useState("");
  const [debouncedUrn, setDebouncedUrn] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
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
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [selectedSP, setSelectedSP] = useState<SalesPerson | null>(null);
  const [spToDelete, setSpToDelete] = useState<SalesPerson | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [panPreviewOpen, setPanPreviewOpen] = useState(false);
  const [panPreviewUrl, setPanPreviewUrl] = useState<string | null>(null);
  const [panPreviewLoading, setPanPreviewLoading] = useState(false);

  const canCreate = hasPermission("add_salesperson");
  const canEdit = hasPermission("change_salesperson");
  const canDelete = hasPermission("delete_salesperson");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setDebouncedBranch(branchFilter.trim());
      setDebouncedUrn(irdaiUrnFilter.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchTerm, branchFilter, irdaiUrnFilter]);

  const fetchSalesPersons = async () => {
    try {
      setLoading(true);
      const response = await salespersonsApi.list(buildListParams(page, pageSize));
      setSalespersons(response.results);
      setTotalCount(response.count);
    } catch (error) {
      console.error("Error fetching salespersons:", error);
      toast.error("Failed to fetch salespersons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchSalesPersons();
  }, [
    isAuthenticated, debouncedSearch, statusFilter, debouncedBranch, debouncedUrn,
    certExpiryFrom, certExpiryTo, effectiveFrom, effectiveTo, page, pageSize,
  ]);

  const activeFilterCount = [
    debouncedSearch, statusFilter, branchFilter.trim(), irdaiUrnFilter.trim(),
    certExpiryFrom, certExpiryTo, effectiveFrom, effectiveTo,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setDebouncedBranch("");
    setDebouncedUrn("");
    setStatusFilter("");
    setBranchFilter("");
    setIrdaiUrnFilter("");
    setCertExpiryFrom("");
    setCertExpiryTo("");
    setEffectiveFrom("");
    setEffectiveTo("");
    setPage(1);
  };

  const handleView = async (sp: SalesPerson) => {
    try {
      const response = await salespersonsApi.get(sp.id);
      setSelectedSP(response);
      setShowDetailModal(true);
    } catch (error) {
      console.error("Error fetching salesperson details:", error);
      toast.error("Failed to fetch salesperson details");
    }
  };

  const handleEdit = async (sp: SalesPerson) => {
    try {
      const response = await salespersonsApi.get(sp.id);
      setSelectedSP(response);
      setShowEditModal(true);
    } catch (error) {
      console.error("Error fetching salesperson details:", error);
      toast.error("Failed to fetch salesperson details");
    }
  };

  const handleDelete = async () => {
    if (!spToDelete) return;
    setDeleting(true);
    try {
      await salespersonsApi.delete(spToDelete.id);
      toast.success("Sales Person deleted successfully");
      setShowDeleteModal(false);
      setSpToDelete(null);
      fetchSalesPersons();
    } catch (error) {
      console.error("Error deleting salesperson:", error);
      toast.error("Failed to delete sales person");
    } finally {
      setDeleting(false);
    }
  };

  const handlePanPreview = async (sp: SalesPerson) => {
    if (!sp.has_pan_card) {
      toast.error("No PAN card uploaded");
      return;
    }
    setPanPreviewLoading(true);
    try {
      const blob = await salespersonsApi.downloadPanCard(sp.id);
      const url = window.URL.createObjectURL(blob);
      setPanPreviewUrl(url);
      setPanPreviewOpen(true);
    } catch (error) {
      console.error("Error fetching PAN card:", error);
      toast.error("Failed to load PAN card");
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

  const buildListParams = (targetPage: number, targetPageSize: number) => {
    const params: Record<string, unknown> = {
      page: targetPage,
      page_size: targetPageSize,
    };
    if (debouncedSearch) params.search = debouncedSearch;
    if (statusFilter) params.status = statusFilter;
    if (debouncedBranch) params.branch = debouncedBranch;
    if (debouncedUrn) params.irdai_urn__icontains = debouncedUrn;
    if (certExpiryFrom) params.certificate_expiry_date__gte = certExpiryFrom;
    if (certExpiryTo) params.certificate_expiry_date__lte = certExpiryTo;
    if (effectiveFrom) params.effective_date__gte = effectiveFrom;
    if (effectiveTo) params.effective_date__lte = effectiveTo;
    return params;
  };

  const exportCurrentRows = async () => {
    if (!totalCount) {
      toast.error("There are no records to export.");
      return;
    }

    try {
      toast.info("Preparing Excel-compatible export…");
      const exportPageSize = 100;
      const firstPage = await salespersonsApi.list(buildListParams(1, exportPageSize));
      const allRows = [...firstPage.results];
      const pages = Math.ceil(firstPage.count / exportPageSize);

      for (let currentPage = 2; currentPage <= pages; currentPage += 1) {
        const response = await salespersonsApi.list(buildListParams(currentPage, exportPageSize));
        allRows.push(...response.results);
      }

      const headers = [
        "Sr No", "Branch", "SP Name", "Employee No", "Training ID", "URN No",
        "Valid Upto Date", "E-mail Id", "Phone Number", "Aadhar Number",
        "PAN Number", "PAN Signature",
      ];
      const rows = allRows.map((sp, index) => [
        index + 1,
        sp.current_working_branch || "",
        [sp.first_name, sp.middle_name, sp.last_name].filter(Boolean).join(" "),
        sp.sp_unique_id,
        sp.training_id || "",
        sp.irdai_urn || "",
        sp.certificate_expiry_date || "",
        sp.email_id || "",
        sp.mobile_number || "",
        sp.aadhaar_number || "",
        sp.pan_number || "",
        sp.has_pan_card ? "Uploaded" : "Not uploaded",
      ]);
      const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
      const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sales-persons-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${allRows.length} filtered SP records exported. Open the file in Excel.`);
    } catch (error) {
      console.error("Error exporting salespersons:", error);
      toast.error("Unable to export salesperson records.");
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);
  const showingStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingEnd = Math.min(page * pageSize, totalCount);

  if (!isAuthenticated) {
    return <div className="p-8 text-sm text-muted-foreground">Please login to view salespersons.</div>;
  }

  return (
    <div className="min-w-0 w-full max-w-full space-y-4 overflow-hidden">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sales Person Master</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage salesperson profiles, branch assignments and regulatory details.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowBulkUploadModal(true)} variant="outline">
            <Upload className="mr-2 h-4 w-4" /> Bulk Upload
          </Button>
          {canCreate && (
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="mr-2 h-4 w-4" /> Create Sales Person
            </Button>
          )}
        </div>
      </div>

      <Card className="w-full min-w-0 max-w-full border shadow-sm">
        <CardContent className="min-w-0 space-y-3 p-3 sm:p-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div className="rounded-md bg-primary/10 p-2 text-primary"><SlidersHorizontal className="h-4 w-4" /></div>
              <div>
                <h2 className="text-sm font-semibold">Search & filters</h2>
                <p className="text-xs text-muted-foreground">Refine the SP list using the fields below.</p>
              </div>
              {activeFilterCount > 0 && <Badge className="ml-1">{activeFilterCount} active</Badge>}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="h-8 border-input bg-background font-medium text-foreground shadow-sm hover:bg-muted"
            >
              <RotateCcw className="mr-2 h-3.5 w-3.5" /> Clear filters
            </Button>
          </div>

          <div className="min-w-0 space-y-2.5">
            <div className="grid min-w-0 grid-cols-1 gap-2.5 xl:grid-cols-3">
              <label className="block min-w-0">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Search SP</span>
                <span className="relative block">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Name, SP ID, URN, email, mobile…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-9 w-full pl-9 text-xs"
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Branch (mapped branch)</span>
                <Input
                  value={branchFilter}
                  onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }}
                  placeholder="Enter exact branch name"
                  className="h-9 text-xs"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">IRDAI URN</span>
                <Input
                  value={irdaiUrnFilter}
                  onChange={(e) => { setIrdaiUrnFilter(e.target.value); setPage(1); }}
                  placeholder="Search URN"
                  className="h-9 text-xs"
                />
              </label>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-2.5 xl:grid-cols-[0.8fr_1.1fr_1.1fr]">
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">SP Status</span>
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Exited">Exited</option>
                </select>
              </label>

              <fieldset className="min-w-0 rounded-lg border border-border/80 bg-muted/30 p-2">
                <legend className="px-1 text-[11px] font-semibold text-foreground">Certificate expiry</legend>
                <div className="grid min-w-0 grid-cols-2 gap-2">
                  <label className="min-w-0 space-y-1">
                    <span className="block text-[10px] text-muted-foreground">From</span>
                    <Input aria-label="Certificate expiry from" type="date" value={certExpiryFrom} max={certExpiryTo || undefined} onChange={(e) => { setCertExpiryFrom(e.target.value); setPage(1); }} className="h-8 min-w-0 w-full bg-background px-2 text-xs" />
                  </label>
                  <label className="min-w-0 space-y-1">
                    <span className="block text-[10px] text-muted-foreground">To</span>
                    <Input aria-label="Certificate expiry to" type="date" value={certExpiryTo} min={certExpiryFrom || undefined} onChange={(e) => { setCertExpiryTo(e.target.value); setPage(1); }} className="h-8 min-w-0 w-full bg-background px-2 text-xs" />
                  </label>
                </div>
              </fieldset>

              <fieldset className="min-w-0 rounded-lg border border-border/80 bg-muted/30 p-2">
                <legend className="px-1 text-[11px] font-semibold text-foreground">Effective date</legend>
                <div className="grid min-w-0 grid-cols-2 gap-2">
                  <label className="min-w-0 space-y-1">
                    <span className="block text-[10px] text-muted-foreground">From</span>
                    <Input aria-label="Effective date from" type="date" value={effectiveFrom} max={effectiveTo || undefined} onChange={(e) => { setEffectiveFrom(e.target.value); setPage(1); }} className="h-8 min-w-0 w-full bg-background px-2 text-xs" />
                  </label>
                  <label className="min-w-0 space-y-1">
                    <span className="block text-[10px] text-muted-foreground">To</span>
                    <Input aria-label="Effective date to" type="date" value={effectiveTo} min={effectiveFrom || undefined} onChange={(e) => { setEffectiveTo(e.target.value); setPage(1); }} className="h-8 min-w-0 w-full bg-background px-2 text-xs" />
                  </label>
                </div>
              </fieldset>
            </div>
          </div>


        </CardContent>
      </Card>

      <div className="flex w-full min-w-0 max-w-full flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Rows per page</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            <option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option>
          </select>
          <span className="hidden sm:inline">{showingStart}–{showingEnd} of {totalCount}</span>
        </div>
        <Button variant="outline" size="sm" onClick={exportCurrentRows} disabled={!totalCount || loading} className="h-8 self-start sm:self-auto">
          <Download className="mr-2 h-3.5 w-3.5" /> Export to Excel
        </Button>
      </div>

      <Card className="w-full min-w-0 max-w-full overflow-hidden border shadow-sm">
        <div className="flex min-w-0 flex-col justify-between gap-2 border-b px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Salesperson records</h2>
            <span className="text-xs text-muted-foreground">({totalCount} total)</span>
          </div>
          <div className="text-xs text-muted-foreground">Showing {showingStart}–{showingEnd} of {totalCount}</div>
        </div>

        <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
          <Table className="min-w-[1480px] table-fixed">
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-[58px] whitespace-nowrap text-xs">Sr No</TableHead>
                <TableHead className="w-[170px] whitespace-nowrap text-xs">Branch</TableHead>
                <TableHead className="w-[190px] whitespace-nowrap text-xs">SP Name</TableHead>
                <TableHead className="w-[125px] whitespace-nowrap text-xs">Employee No</TableHead>
                <TableHead className="w-[115px] whitespace-nowrap text-xs">Training ID</TableHead>
                <TableHead className="w-[135px] whitespace-nowrap text-xs">URN No</TableHead>
                <TableHead className="w-[125px] whitespace-nowrap text-xs">Valid Upto Date</TableHead>
                <TableHead className="w-[200px] whitespace-nowrap text-xs">E-mail Id</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap text-xs">Phone Number</TableHead>
                <TableHead className="w-[135px] whitespace-nowrap text-xs">Aadhar Number</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap text-xs">PAN Number</TableHead>
                <TableHead className="w-[115px] whitespace-nowrap text-xs">PAN Signature</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap border-l border-border/60 bg-muted/40 text-right text-xs">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={13} className="h-28 text-center text-sm text-muted-foreground">Loading salesperson records…</TableCell></TableRow>
              ) : salespersons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <Users className="h-6 w-6 text-muted-foreground/50" />
                      <p className="text-sm font-medium">No salespersons found</p>
                      <p className="text-xs text-muted-foreground">Try adjusting the search or filters.</p>
                      {activeFilterCount > 0 && <Button variant="link" size="sm" onClick={clearFilters}>Clear filters</Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ) : salespersons.map((sp, index) => (
                <TableRow key={sp.id} className="align-middle">
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{(page - 1) * pageSize + index + 1}</TableCell>
                  <TableCell className="max-w-[190px] truncate text-sm" title={sp.current_working_branch || ""}>{sp.current_working_branch || "—"}</TableCell>
                  <TableCell>
                    <p className="whitespace-nowrap text-sm font-semibold">{[sp.first_name, sp.middle_name, sp.last_name].filter(Boolean).join(" ")}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{sp.sp_unique_id}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{sp.training_id || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{sp.irdai_urn || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{formatDate(sp.certificate_expiry_date)}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-sm" title={sp.email_id || ""}>{sp.email_id || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{sp.mobile_number || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{sp.aadhaar_number || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{sp.pan_number || "—"}</TableCell>
                  <TableCell>
                    {sp.has_pan_card ? (
                      <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => handlePanPreview(sp)} disabled={panPreviewLoading}>
                        <FileImage className="mr-1 h-3.5 w-3.5" /> View
                      </Button>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="border-l border-border/60 bg-inherit text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="View details" onClick={() => handleView(sp)}><Eye className="h-4 w-4" /></Button>
                      {canEdit && <Button variant="ghost" size="icon" className="h-8 w-8" title="Edit SP" onClick={() => handleEdit(sp)}><Pencil className="h-4 w-4" /></Button>}
                      {canDelete && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete SP" onClick={() => { setSpToDelete(sp); setShowDeleteModal(true); }}><Trash2 className="h-4 w-4" /></Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-3 border-t px-4 py-3 sm:flex-row sm:items-center">
          <div className="text-xs text-muted-foreground">{showingStart}–{showingEnd} of {totalCount} records</div>
          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs text-muted-foreground">Page {Math.min(page, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)}</span>
            <Button variant="outline" size="sm" className="h-8" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1 || loading}>
              <ChevronLeft className="mr-1 h-4 w-4" /> Previous
            </Button>
            <Button variant="outline" size="sm" className="h-8" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages || loading}>
              Next <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {showCreateModal && <SPCreateModal onClose={() => setShowCreateModal(false)} onSuccess={() => { setShowCreateModal(false); fetchSalesPersons(); }} />}
      {showBulkUploadModal && <SPBulkUploadModal onClose={() => setShowBulkUploadModal(false)} onSuccess={() => { setShowBulkUploadModal(false); fetchSalesPersons(); }} />}
      {showDetailModal && selectedSP && <SPDetailModal salesperson={selectedSP} onClose={() => { setShowDetailModal(false); setSelectedSP(null); }} />}
      {showEditModal && selectedSP && <SPEditModal salesperson={selectedSP} onClose={() => { setShowEditModal(false); setSelectedSP(null); }} onSuccess={() => { setShowEditModal(false); setSelectedSP(null); fetchSalesPersons(); }} />}
      {showDeleteModal && spToDelete && (
        <DeleteConfirmModal
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onConfirm={handleDelete}
          title="Delete Sales Person"
          description="Are you sure you want to delete this sales person? This action cannot be undone."
          itemName={`${spToDelete.sp_unique_id} - ${[spToDelete.first_name, spToDelete.middle_name, spToDelete.last_name].filter(Boolean).join(" ")}`}
          loading={deleting}
        />
      )}
      <Dialog open={panPreviewOpen} onOpenChange={(open) => { if (!open) closePanPreview(); }}>
        <DialogContent className="max-w-4xl">
          <div className="flex flex-col items-center">
            {panPreviewLoading ? <div className="py-8 text-center text-sm">Loading PAN card…</div> : panPreviewUrl ? <img src={panPreviewUrl} alt="PAN Card" className="max-h-[85vh] max-w-full object-contain" /> : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
