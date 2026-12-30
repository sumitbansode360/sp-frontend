
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { salespersonsApi } from "@/lib/api";
import { SalesPerson } from "@/types/salesperson";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileImage,
  Download,
  SlidersHorizontal,
  RotateCcw,
  Users,
  Upload,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const csvCell = (value: unknown) => {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export default function SalesPersonsPage() {
  const { isAuthenticated, hasPermission } = useAuth();

  const [salespersons, setSalespersons] = useState<SalesPerson[]>([]);
  const [loading, setLoading] = useState(true);

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [debouncedBranch, setDebouncedBranch] = useState("");
  const [debouncedCurrentWorkingBranch, setDebouncedCurrentWorkingBranch] =
    useState("");
  const [debouncedUrn, setDebouncedUrn] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [currentWorkingBranchFilter, setCurrentWorkingBranchFilter] =
    useState("");
  const [irdaiUrnFilter, setIrdaiUrnFilter] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);

  const [selectedSP, setSelectedSP] = useState<SalesPerson | null>(null);
  const [spToDelete, setSpToDelete] = useState<SalesPerson | null>(null);
  const [deleting, setDeleting] = useState(false);

  // PAN preview
  const [panPreviewOpen, setPanPreviewOpen] = useState(false);
  const [panPreviewUrl, setPanPreviewUrl] = useState<string | null>(null);
  const [panPreviewLoading, setPanPreviewLoading] = useState(false);

  // Permissions
  const canCreate = hasPermission("add_salesperson");
  const canEdit = hasPermission("change_salesperson");
  const canDelete = hasPermission("delete_salesperson");

  // Debounce search and filters
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setDebouncedBranch(branchFilter.trim());
      setDebouncedCurrentWorkingBranch(
        currentWorkingBranchFilter.trim()
      );
      setDebouncedUrn(irdaiUrnFilter.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    searchTerm,
    branchFilter,
    currentWorkingBranchFilter,
    irdaiUrnFilter,
  ]);

  // Build API query parameters
  const buildListParams = (
    targetPage: number,
    targetPageSize: number
  ) => {
    const params: Record<string, unknown> = {
      page: targetPage,
      page_size: targetPageSize,
    };

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    if (statusFilter) {
      params.status = statusFilter;
    }

    if (debouncedBranch) {
      params.branch_mapping = debouncedBranch;
    }

    if (debouncedCurrentWorkingBranch) {
      params.current_working_branch = debouncedCurrentWorkingBranch;
    }

    if (debouncedUrn) {
      params.irdai_urn__icontains = debouncedUrn;
    }

    return params;
  };

  // Fetch salesperson records
  const fetchSalesPersons = async () => {
    try {
      setLoading(true);

      const response = await salespersonsApi.list(
        buildListParams(page, pageSize)
      );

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
    if (isAuthenticated) {
      fetchSalesPersons();
    }
  }, [
    isAuthenticated,
    debouncedSearch,
    statusFilter,
    debouncedBranch,
    debouncedCurrentWorkingBranch,
    debouncedUrn,
    page,
    pageSize,
  ]);

  // Active filter count
  const activeFilterCount = [
    debouncedSearch,
    statusFilter,
    branchFilter.trim(),
    currentWorkingBranchFilter.trim(),
    irdaiUrnFilter.trim(),
  ].filter(Boolean).length;

  // Clear filters
  const clearFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");

    setDebouncedBranch("");
    setDebouncedCurrentWorkingBranch("");
    setDebouncedUrn("");

    setStatusFilter("");
    setBranchFilter("");
    setCurrentWorkingBranchFilter("");
    setIrdaiUrnFilter("");

    setPage(1);
  };

  // View salesperson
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

  // Edit salesperson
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

  // Delete salesperson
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

  // PAN card preview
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

  // Export filtered records
  const exportCurrentRows = async () => {
    if (!totalCount) {
      toast.error("There are no records to export.");
      return;
    }

    try {
      toast.info("Preparing Excel-compatible export…");

      const exportPageSize = 100;

      const firstPage = await salespersonsApi.list(
        buildListParams(1, exportPageSize)
      );

      const allRows = [...firstPage.results];

      const pages = Math.ceil(firstPage.count / exportPageSize);

      for (
        let currentPage = 2;
        currentPage <= pages;
        currentPage += 1
      ) {
        const response = await salespersonsApi.list(
          buildListParams(currentPage, exportPageSize)
        );

        allRows.push(...response.results);
      }

      const headers = [
        "Sr No",
        "Branch",
        "First Name",
        "Middle Name",
        "Last Name",
        "Employee No",
        "Training ID",
        "URN No",
        "Valid Upto Date",
        "Effective Date",
        "E-mail Id",
        "Status",
        "Phone Number",
        "Aadhar Number",
        "PAN Number",
        "PAN Signature",
      ];

      const rows = allRows.map((sp, index) => [
        index + 1,
        sp.current_working_branch || "",
        sp.first_name || "",
        sp.middle_name || "",
        sp.last_name || "",
        sp.sp_unique_id || "",
        sp.training_id || "",
        sp.irdai_urn || "",
        sp.certificate_expiry_date || "",
        sp.effective_date || "",
        sp.email_id || "",
        sp.status || "",
        sp.mobile_number || "",
        sp.aadhaar_number || "",
        sp.pan_number || "",
        sp.has_pan_card ? "Uploaded" : "Not uploaded",
      ]);

      const csv = [headers, ...rows]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");

      const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = `sales-persons-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast.success(
        `${allRows.length} filtered SP records exported. Open the file in Excel.`
      );
    } catch (error) {
      console.error("Error exporting salespersons:", error);
      toast.error("Unable to export salesperson records.");
    }
  };

  // Pagination calculations
  const totalPages = Math.ceil(totalCount / pageSize);

  const showingStart =
    totalCount === 0 ? 0 : (page - 1) * pageSize + 1;

  const showingEnd = Math.min(page * pageSize, totalCount);

  if (!isAuthenticated) {
    return (
      <div className="p-8 text-sm text-muted-foreground">
        Please login to view salespersons.
      </div>
    );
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
          {canCreate && (
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-700 text-white shadow-sm hover:bg-blue-800"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Sales Person
            </Button>
          )}

          <Button
            onClick={() => setShowBulkUploadModal(true)}
            variant="outline"
            className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
          >
            <Upload className="mr-2 h-4 w-4 text-blue-700" />
            Bulk Upload
          </Button>

          <Button
            variant="outline"
            onClick={exportCurrentRows}
            disabled={!totalCount || loading}
            className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
          >
            <Download className="mr-2 h-4 w-4 text-blue-700" />
            Export to Excel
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
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              disabled={activeFilterCount === 0}
              className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
            >
              <RotateCcw className="mr-2 h-3.5 w-3.5 text-blue-700" />
              Clear filters
            </Button>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-5">

            {/* Search SP */}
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
                  className="h-9 w-full rounded-lg border-blue-200/90 bg-white pl-9 text-xs shadow-sm focus-visible:ring-blue-600"
                />
              </span>
            </label>

            {/* Current Working Branch */}
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                Current Branch
              </span>

              <Input
                value={currentWorkingBranchFilter}
                onChange={(e) => {
                  setCurrentWorkingBranchFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Search current branch"
                className="h-9 border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600"
              />
            </label>

            {/* Branch Assignments */}
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                Branch Assignments
              </span>

              <Input
                value={branchFilter}
                onChange={(e) => {
                  setBranchFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Search branch assignments"
                className="h-9 border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600"
              />
            </label>

            {/* SP Status */}
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                SP Status
              </span>

              <Select
                value={statusFilter || "all"}
                onValueChange={(value) => {
                  setStatusFilter(value === "all" ? "" : value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-full border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Exited">Exited</SelectItem>
                </SelectContent>
              </Select>
            </label>

            {/* IRDAI URN */}
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                IRDAI URN
              </span>

              <Input
                value={irdaiUrnFilter}
                onChange={(e) => {
                  setIrdaiUrnFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Search URN..."
                className="h-9 w-full border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600"
              />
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

              <Select
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value));
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-7 w-[70px] border-blue-200 bg-white text-xs text-slate-800 focus-visible:ring-blue-600">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </label>

            <span>
              Showing {showingStart}–{showingEnd} of {totalCount}
            </span>
          </div>
        </div>

        {/* Horizontal scrolling is restricted to the table container */}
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
                <TableHead className="px-2 text-xs font-semibold text-blue-950">
                  Sr No.
                </TableHead>

                <TableHead className="max-w-[150px] px-2 text-xs font-semibold text-blue-950">
                  Branch
                </TableHead>

                <TableHead className="max-w-[120px] px-2 text-xs font-semibold text-blue-950">
                  First Name
                </TableHead>

                <TableHead className="max-w-[120px] px-2 text-xs font-semibold text-blue-950">
                  Middle Name
                </TableHead>

                <TableHead className="max-w-[120px] px-2 text-xs font-semibold text-blue-950">
                  Last Name
                </TableHead>

                <TableHead className="max-w-[100px] px-2 text-xs font-semibold text-blue-950">
                  Employee No
                </TableHead>

                <TableHead className="max-w-[120px] px-2 text-xs font-semibold text-blue-950">
                  Training ID
                </TableHead>

                <TableHead className="max-w-[120px] px-2 text-xs font-semibold text-blue-950">
                  URN No
                </TableHead>

                <TableHead className="px-2 text-xs font-semibold text-blue-950">
                  Valid Upto Date
                </TableHead>

                <TableHead className="px-2 text-xs font-semibold text-blue-950">
                  Effective Date
                </TableHead>

                {/* Fixed Email ID column width */}
                <TableHead className="w-[260px] min-w-[260px] max-w-[260px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                  E-mail Id
                </TableHead>

                {/* NEW: Status column */}
                <TableHead className="w-[110px] min-w-[110px] max-w-[110px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                  Status
                </TableHead>

                {/* Fixed Phone Number column width */}
                <TableHead className="w-[150px] min-w-[150px] max-w-[150px] whitespace-nowrap px-3 text-xs font-semibold text-blue-950">
                  Phone Number
                </TableHead>

                <TableHead className="min-w-[140px] max-w-[180px] px-2 text-xs font-semibold text-blue-950">
                  Aadhar Number
                </TableHead>

                <TableHead className="min-w-[140px] max-w-[180px] px-2 text-xs font-semibold text-blue-950">
                  PAN Number
                </TableHead>

                <TableHead className="px-2 text-xs font-semibold text-blue-950">
                  PAN Signature
                </TableHead>

                <TableHead className="px-2 text-xs font-semibold text-blue-950">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={17}
                    className="h-28 text-center text-sm text-slate-500"
                  >
                    Loading salesperson records…
                  </TableCell>
                </TableRow>
              ) : salespersons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={17} className="h-32 text-center">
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
                      className="max-w-[150px] truncate px-2 text-xs text-slate-800"
                      title={sp.current_working_branch || ""}
                    >
                      {sp.current_working_branch || "—"}
                    </TableCell>

                    <TableCell
                      className="max-w-[120px] truncate px-2 text-xs text-slate-800"
                      title={sp.first_name || ""}
                    >
                      {sp.first_name || "—"}
                    </TableCell>

                    <TableCell
                      className="max-w-[120px] truncate px-2 text-xs text-slate-800"
                      title={sp.middle_name || ""}
                    >
                      {sp.middle_name || "—"}
                    </TableCell>

                    <TableCell
                      className="max-w-[120px] truncate px-2 text-xs text-slate-800"
                      title={sp.last_name || ""}
                    >
                      {sp.last_name || "—"}
                    </TableCell>

                    <TableCell
                      className="max-w-[100px] truncate px-2 text-xs text-slate-800"
                      title={sp.sp_unique_id || ""}
                    >
                      {sp.sp_unique_id || "—"}
                    </TableCell>

                    <TableCell
                      className="max-w-[120px] truncate px-2 text-xs text-slate-800"
                      title={sp.training_id || ""}
                    >
                      {sp.training_id || "—"}
                    </TableCell>

                    <TableCell
                      className="max-w-[120px] truncate px-2 text-xs text-slate-800"
                      title={sp.irdai_urn || ""}
                    >
                      {sp.irdai_urn || "—"}
                    </TableCell>

                    <TableCell className="whitespace-nowrap px-3 text-xs text-slate-800">
                      {formatDate(sp.certificate_expiry_date)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap px-2 text-xs text-slate-800">
                      {formatDate(sp.effective_date)}
                    </TableCell>

                    {/* Fixed Email ID cell */}
                    <TableCell
                      className="w-[260px] min-w-[260px] max-w-[260px] overflow-hidden text-ellipsis whitespace-nowrap px-3 text-xs text-slate-800"
                      title={sp.email_id || ""}
                    >
                      {sp.email_id || "—"}
                    </TableCell>

                    {/* NEW: Status cell */}
                    <TableCell className="w-[110px] min-w-[110px] max-w-[110px] px-3">
                      <Badge
                        variant="outline"
                        className={
                          sp.status === "Active"
                            ? "border-green-200 bg-green-50 text-green-700"
                            : sp.status === "Inactive"
                            ? "border-yellow-200 bg-yellow-50 text-yellow-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }
                      >
                        {sp.status}
                      </Badge>
                    </TableCell>

                    {/* Fixed Phone Number cell */}
                    <TableCell
                      className="w-[150px] min-w-[150px] max-w-[150px] truncate whitespace-nowrap px-3 text-xs text-slate-800"
                      title={sp.mobile_number || ""}
                    >
                      {sp.mobile_number || "—"}
                    </TableCell>

                    <TableCell className="min-w-[140px] max-w-[180px] px-2 text-xs text-slate-800">
                      {sp.aadhaar_number || "—"}
                    </TableCell>

                    <TableCell className="min-w-[140px] max-w-[180px] px-2 text-xs text-slate-800">
                      {sp.pan_number || "—"}
                    </TableCell>

                    <TableCell className="px-2 text-xs text-slate-800">
                      {sp.has_pan_card ? (
                        <button
                          onClick={() => handlePanPreview(sp)}
                          disabled={panPreviewLoading}
                          className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 disabled:opacity-50"
                          title="Click to view PAN card"
                        >
                          <FileImage className="h-4 w-4" />
                          <span className="text-xs">View</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Not uploaded
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="px-2 text-right">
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

                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-700 hover:bg-blue-100/70 hover:text-blue-800"
                            title="Edit SP"
                            onClick={() => handleEdit(sp)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        {canDelete && (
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
                        )}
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
              Page {Math.min(page, Math.max(totalPages, 1))} of{" "}
              {Math.max(totalPages, 1)}
            </span>

            <Button
              variant="outline"
              size="sm"
              className="h-8 border-blue-200 text-blue-900 hover:bg-blue-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="h-8 border-blue-200 text-blue-900 hover:bg-blue-50"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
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
          itemName={`${spToDelete.sp_unique_id} - ${[
            spToDelete.first_name,
            spToDelete.middle_name,
            spToDelete.last_name,
          ]
            .filter(Boolean)
            .join(" ")}`}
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
