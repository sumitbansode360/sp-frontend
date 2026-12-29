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
ChevronDown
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
  <div className="min-h-screen w-full min-w-0 max-w-full space-y-4 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
    {/* Page Header */}
    <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <div className="text-xs text-slate-500">
          Home / Sales Person Master
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Sales Person Master
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Manage salesperson profiles, branch assignments and regulatory details.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-700 text-white shadow-sm hover:bg-blue-800"
        >
          <Plus className="mr-2 h-4 w-4" /> Create Sales Person
        </Button>

        <Button
          onClick={() => setShowBulkUploadModal(true)}
          variant="outline"
          className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
        >
          <Upload className="mr-2 h-4 w-4 text-blue-700" /> Bulk Upload
        </Button>

        <Button
          variant="outline"
          onClick={exportCurrentRows}
          disabled={!totalCount || loading}
          className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
        >
          <Download className="mr-2 h-4 w-4 text-blue-700" /> Export to Excel
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={clearFilters}
          className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
        >
          <RotateCcw className="mr-2 h-3.5 w-3.5 text-blue-700" /> Clear filters
        </Button>
      </div>
    </div>

    {/* Search & Filters */}
    <Card className="w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white shadow-sm">
      <CardContent className="min-w-0 space-y-5 p-5 md:p-6">
        <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
              <SlidersHorizontal className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Search &amp; Filters
              </h2>
            </div>

            {activeFilterCount > 0 && (
              <Badge className="ml-1 bg-blue-700 text-white hover:bg-blue-700">
                {activeFilterCount} active
              </Badge>
            )}
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {/* 1. Search SP */}
          <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Search SP
            </span>

            <span className="relative block">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-blue-700"
              />

              <Input
                placeholder="Name, SP ID, URN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-11 w-full rounded-lg border-slate-200 bg-white pl-9 text-sm shadow-sm focus-visible:ring-blue-600"
              />
            </span>
          </label>

          {/* 2. Branch */}
          <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Branch
            </span>

            <Input
              value={branchFilter}
              onChange={(e) => {
                setBranchFilter(e.target.value);
                setPage(1);
              }}
              placeholder="Search branch..."
              className="h-11 w-full rounded-lg border-slate-200 bg-white text-sm shadow-sm focus-visible:ring-blue-600"
            />
          </label>

          {/* 3. IRDAI URN */}
          <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              IRDAI URN
            </span>

            <Input
              value={irdaiUrnFilter}
              onChange={(e) => {
                setIrdaiUrnFilter(e.target.value);
                setPage(1);
              }}
              placeholder="Search URN..."
              className="h-11 w-full rounded-lg border-slate-200 bg-white text-sm shadow-sm focus-visible:ring-blue-600"
            />
          </label>

          {/* 4. State */}
          <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              State
            </span>

            <div className="relative">
              <input
                type="text"
                list="salesperson-state-options"
                placeholder="Search or select state"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-800 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <datalist id="salesperson-state-options">
                <option value="Maharashtra" />
                <option value="Karnataka" />
                <option value="Gujarat" />
                <option value="Delhi" />
                <option value="Rajasthan" />
                <option value="Uttar Pradesh" />
                <option value="Madhya Pradesh" />
                <option value="Tamil Nadu" />
                <option value="Telangana" />
                <option value="West Bengal" />
              </datalist>
            </div>
          </label>

          {/* 5. City */}
          <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              City
            </span>

            <div className="relative">
              <input
                type="text"
                list="salesperson-city-options"
                placeholder="Search or select city"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-800 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <datalist id="salesperson-city-options">
                <option value="Mumbai" />
                <option value="Pune" />
                <option value="Nagpur" />
                <option value="Nashik" />
                <option value="Mysore" />
                <option value="Bengaluru" />
                <option value="Hubli" />
                <option value="Ahmedabad" />
                <option value="Surat" />
                <option value="Vadodara" />
                <option value="Delhi" />
                <option value="Jaipur" />
                <option value="Agra" />
                <option value="Patiala" />
                <option value="Chandigarh" />
                <option value="Lucknow" />
                <option value="Bhopal" />
                <option value="Chennai" />
                <option value="Hyderabad" />
                <option value="Kolkata" />
              </datalist>
            </div>
          </label>

          {/* 6. SP Status */}
          <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              SP Status
            </span>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Exited">Exited</option>
            </select>
          </label>
        </div>
      </CardContent>
    </Card>

    {/* Salesperson Records */}
    <Card className="block w-full min-w-0 max-w-full overflow-hidden border-blue-200/80 bg-white shadow-sm">
      {/* Records Header */}
      <div className="flex min-w-0 flex-col justify-between gap-2 border-b border-blue-100 bg-blue-50/40 px-4 py-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-blue-700" />
          <h2 className="text-sm font-semibold text-slate-900">
            Salesperson Records
          </h2>
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
            {totalCount} total
          </Badge>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600">
          <label className="flex items-center gap-1.5">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-7 rounded-md border border-blue-200 bg-white px-2 text-xs text-slate-800"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>

          <span>
            Showing {showingStart}–{showingEnd} of {totalCount}
          </span>
        </div>
      </div>

      {/* IMPORTANT: This is the only horizontal scroll area */}
      <div
        className="block w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden overscroll-x-contain"
        style={{
          width: "100%",
          maxWidth: "100%",
          contain: "inline-size",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <Table className="w-full min-w-[1900px] table-fixed">
          <TableHeader>
            <TableRow className="border-blue-100 bg-blue-50/70 hover:bg-blue-50/70">
              <TableHead className="w-[65px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Sr No.
              </TableHead>

              <TableHead className="w-[140px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Branch
              </TableHead>

              <TableHead className="w-[180px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                SP Name
              </TableHead>

              <TableHead className="w-[140px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Employee Name
              </TableHead>

              <TableHead className="w-[130px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Training ID
              </TableHead>

              <TableHead className="w-[150px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                URN No.
              </TableHead>

              <TableHead className="w-[140px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Valid Upto Date
              </TableHead>

              <TableHead className="w-[200px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                E-mail ID
              </TableHead>

              <TableHead className="w-[140px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Phone Number
              </TableHead>

              <TableHead className="w-[150px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                Aadhar Number
              </TableHead>

              <TableHead className="w-[140px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                PAN Number
              </TableHead>

              <TableHead className="w-[140px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                PAN Signature
              </TableHead>

              <TableHead className="w-[150px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                PAN
              </TableHead>

              <TableHead className="sticky right-0 z-10 w-[96px] whitespace-nowrap border-l border-blue-200/70 bg-blue-50/95 px-2 text-right text-xs font-semibold text-blue-950">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={14} className="h-28 text-center text-sm text-slate-500">
                  Loading salesperson records…
                </TableCell>
              </TableRow>
            ) : salespersons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={14} className="h-32 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <Users className="h-6 w-6 text-blue-400" />
                    <p className="text-sm font-medium text-slate-800">
                      No salespersons found
                    </p>
                    <p className="text-xs text-slate-500">
                      Try adjusting the search or filters.
                    </p>

                    {activeFilterCount > 0 && (
                      <Button
                        variant="link"
                        size="sm"
                        className="text-blue-700"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              salespersons.map((sp, index) => (
                <TableRow
                  key={sp.id}
                  className="group border-blue-100/70 align-middle hover:bg-blue-50/40"
                >
                  <TableCell className="whitespace-nowrap px-3 text-xs text-slate-500">
                    {(page - 1) * pageSize + index + 1}
                  </TableCell>

                  <TableCell
                    className="truncate px-3 text-xs text-slate-800"
                    title={sp.current_working_branch || ""}
                  >
                    {sp.current_working_branch || "—"}
                  </TableCell>

                  <TableCell className="truncate px-3 text-xs font-semibold text-slate-900">
                    {[sp.first_name, sp.middle_name, sp.last_name]
                      .filter(Boolean)
                      .join(" ") || "—"}
                  </TableCell>

                  <TableCell className="truncate px-3 font-mono text-xs text-slate-700">
                    {sp.sp_unique_id || "—"}
                  </TableCell>

                  <TableCell className="truncate px-3 text-xs text-slate-800">
                    {sp.training_id || "—"}
                  </TableCell>

                  <TableCell className="truncate px-3 font-mono text-xs text-slate-700">
                    {sp.irdai_urn || "—"}
                  </TableCell>

                  <TableCell className="whitespace-nowrap px-3 text-xs text-slate-800">
                    {formatDate(sp.certificate_expiry_date)}
                  </TableCell>

                  <TableCell
                    className="truncate px-3 text-xs text-slate-800"
                    title={sp.email_id || ""}
                  >
                    {sp.email_id || "—"}
                  </TableCell>

                  <TableCell className="whitespace-nowrap px-3 text-xs text-slate-800">
                    {sp.mobile_number || "—"}
                  </TableCell>

                  <TableCell className="truncate px-3 font-mono text-xs text-slate-700">
                    {sp.aadhaar_number ? "[Aadhaar Redacted]" : "—"}
                  </TableCell>

                  <TableCell className="truncate px-3 font-mono text-xs text-slate-700">
                    {sp.pan_number || "—"}
                  </TableCell>

                  <TableCell className="px-3 text-xs text-slate-700">
                    —
                  </TableCell>

                  <TableCell className="px-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 whitespace-nowrap border-blue-200 text-blue-700 hover:bg-blue-50"
                      title="Upload PAN Card"
                      disabled
                    >
                      <Upload className="mr-1.5 h-3.5 w-3.5" />
                      Upload Details
                    </Button>
                  </TableCell>

                  {/* Existing Actions */}
                  <TableCell className="sticky right-0 z-10 border-l border-blue-200/70 bg-white px-2 text-right group-hover:bg-blue-50/60">
                    <div className="flex justify-end gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-700 hover:bg-blue-100/70 hover:text-blue-800"
                        title="View details"
                        onClick={() => handleView(sp)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>

                      {/* {canEdit && ( */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-700 hover:bg-blue-100/70 hover:text-blue-800"
                        title="Edit SP"
                        onClick={() => handleEdit(sp)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      {/* )} */}

                      {/* {canDelete && ( */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:bg-red-50 hover:text-destructive"
                        title="Delete SP"
                        onClick={() => {
                          setSpToDelete(sp);
                          setShowDeleteModal(true);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                      {/* )} */}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex min-w-0 flex-col justify-between gap-3 border-t border-blue-100 bg-white px-4 py-3 sm:flex-row sm:items-center">
        <div className="text-xs text-slate-600">
          Showing {showingStart}–{showingEnd} of {totalCount} records
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-1 text-xs text-slate-600">
            Page {Math.min(page, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)}
          </span>

          <Button
            variant="outline"
            size="sm"
            className="h-8 border-blue-200 text-blue-900 hover:bg-blue-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
          >
            <ChevronLeft className="mr-1 h-4 w-4" /> Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 border-blue-200 text-blue-900 hover:bg-blue-50"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || loading}
          >
            Next <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>

    {/* Create Sales Person Modal */}
    {showCreateModal && (
      <SPCreateModal
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false);
          fetchSalesPersons();
        }}
      />
    )}

    {/* Bulk Upload Modal */}
    {showBulkUploadModal && (
      <SPBulkUploadModal
        onClose={() => setShowBulkUploadModal(false)}
        onSuccess={() => {
          setShowBulkUploadModal(false);
          fetchSalesPersons();
        }}
      />
    )}

    {/* Detail Modal */}
    {showDetailModal && selectedSP && (
      <SPDetailModal
        salesperson={selectedSP}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedSP(null);
        }}
      />
    )}

    {/* Edit Modal */}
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

    {/* Delete Confirmation Modal */}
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

    {/* PAN Preview Dialog */}
    <Dialog
      open={panPreviewOpen}
      onOpenChange={(open) => {
        if (!open) closePanPreview();
      }}
    >
      <DialogContent className="max-w-4xl">
        <div className="flex flex-col items-center">
          {panPreviewLoading ? (
            <div className="py-8 text-center text-sm">
              Loading PAN card…
            </div>
          ) : panPreviewUrl ? (
            <img
              src={panPreviewUrl}
              alt="PAN Card"
              className="max-h-[85vh] max-w-full object-contain"
            />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  </div>
);
}

