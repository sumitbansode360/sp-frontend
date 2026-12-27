"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { auditLogsApi } from "@/lib/api";
import { AuditLog } from "@/lib/api/audit-logs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import {
  Download, Search, ChevronLeft, ChevronRight, Eye,
  SlidersHorizontal, RotateCcw, History,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const formatDate = (value: string) => {
  const date = new Date(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const csvCell = (value: unknown) => {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export default function AuditLogsPage() {
  const { isAuthenticated } = useAuth();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [timestampFrom, setTimestampFrom] = useState("");
  const [timestampTo, setTimestampTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated) fetchAuditLogs();
  }, [
    isAuthenticated, searchTerm, actionFilter, entityTypeFilter, sourceFilter,
    timestampFrom, timestampTo, page, pageSize,
  ]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const params: Record<string, unknown> = {
        page,
        page_size: pageSize,
      };
      if (searchTerm) params.search = searchTerm;
      if (actionFilter) params.action = actionFilter;
      if (entityTypeFilter) params.entity_type = entityTypeFilter;
      if (sourceFilter) params.source = sourceFilter;
      if (timestampFrom) params.timestamp_after = timestampFrom;
      if (timestampTo) params.timestamp_before = timestampTo;
      params.ordering = "-timestamp";

      const response = await auditLogsApi.list(params);
      setAuditLogs(response.results);
      setTotalCount(response.count);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      toast.error("Failed to fetch audit logs");
    } finally {
      setLoading(false);
    }
  };

  const activeFilterCount = [
    searchTerm, actionFilter, entityTypeFilter, sourceFilter,
    timestampFrom, timestampTo,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchTerm("");
    setActionFilter("");
    setEntityTypeFilter("");
    setSourceFilter("");
    setTimestampFrom("");
    setTimestampTo("");
    setPage(1);
  };

  const handleViewDetails = (log: AuditLog) => {
    setSelectedLog(log);
    setShowDetailModal(true);
  };

  const exportToExcel = async () => {
    if (!totalCount) {
      toast.error("There are no records to export.");
      return;
    }

    try {
      toast.info("Preparing Excel-compatible export…");
      const exportPageSize = 100;
      const firstPage = await auditLogsApi.list({
        page: 1,
        page_size: exportPageSize,
        search: searchTerm,
        action: actionFilter,
        entity_type: entityTypeFilter,
        source: sourceFilter,
        timestamp_after: timestampFrom,
        timestamp_before: timestampTo,
        ordering: "-timestamp",
      });
      const allRows = [...firstPage.results];
      const pages = Math.ceil(firstPage.count / exportPageSize);

      for (let currentPage = 2; currentPage <= pages; currentPage += 1) {
        const response = await auditLogsApi.list({
          page: currentPage,
          page_size: exportPageSize,
          search: searchTerm,
          action: actionFilter,
          entity_type: entityTypeFilter,
          source: sourceFilter,
          timestamp_after: timestampFrom,
          timestamp_before: timestampTo,
          ordering: "-timestamp",
        });
        allRows.push(...response.results);
      }

      const headers = [
        "Timestamp", "Actor", "Action", "Entity Type", "Entity ID",
        "Source", "Old Values", "New Values",
      ];
      const rows = allRows.map((log) => [
        formatDate(log.timestamp),
        log.actor_email || "System",
        log.action_display,
        log.entity_type,
        log.entity_id,
        log.source_display,
        log.old_values ? JSON.stringify(log.old_values) : "",
        log.new_values ? JSON.stringify(log.new_values) : "",
      ]);
      const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
      const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${allRows.length} audit log records exported. Open the file in Excel.`);
    } catch (error) {
      console.error("Error exporting audit logs:", error);
      toast.error("Unable to export audit log records.");
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);
  const showingStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingEnd = Math.min(page * pageSize, totalCount);

  if (!isAuthenticated) {
    return <div className="p-8 text-sm text-muted-foreground">Please login to view audit logs.</div>;
  }

  return (
    <div className="min-h-screen w-full max-w-full space-y-4 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xs text-slate-500">Home / Audit Logs</div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Audit Logs</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            View all system activity and changes for compliance tracking.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={exportToExcel}
            disabled={!totalCount || loading}
            className="bg-blue-700 text-white shadow-sm hover:bg-blue-800"
          >
            <Download className="mr-2 h-4 w-4" /> Export to Excel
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-blue-200/80 bg-white shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Total Events</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{totalCount}</p>
            <p className="mt-0.5 text-xs text-blue-700">All logged activities</p>
          </CardContent>
        </Card>
        <Card className="border-blue-200/80 bg-white shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Page Events</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{auditLogs.length}</p>
            <p className="mt-0.5 text-xs text-slate-500">Loaded in current view</p>
          </CardContent>
        </Card>
        <Card className="border-blue-200/80 bg-white shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Unique Actors</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {new Set(auditLogs.map((l) => l.actor_email || "System")).size}
            </p>
            <p className="mt-0.5 text-xs text-blue-700">Active in current page</p>
          </CardContent>
        </Card>
        <Card className="border-blue-200/80 bg-white shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Active Sources</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {new Set(auditLogs.map((l) => l.source_display).filter(Boolean)).size}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">UI, API &amp; sync feeds</p>
          </CardContent>
        </Card>
      </div>

      <Card className="w-full min-w-0 max-w-full border-blue-200/80 bg-white shadow-sm">
        <CardContent className="min-w-0 space-y-3 p-3 sm:p-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div className="rounded-md bg-blue-50 p-2 text-blue-700">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Search &amp; Filters</h2>
                <p className="text-xs text-slate-500">Refine the audit log list using the fields below.</p>
              </div>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-blue-700 px-2 py-0.5 text-xs font-medium text-white">
                  {activeFilterCount} active
                </span>
              )}
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-6">
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Search</span>
              <span className="relative block">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-blue-700/70"
                />
                <Input
                  placeholder="Actor email, entity ID…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 w-full border-blue-200/90 bg-white pl-8 text-xs focus-visible:ring-blue-600"
                />
              </span>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Action</span>
              <select
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded-md border border-blue-200/90 bg-white px-2.5 text-xs text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <option value="">All actions</option>
                <option value="CREATE">Create</option>
                <option value="UPDATE">Update</option>
                <option value="DELETE">Delete</option>
                <option value="LOGIN">Login</option>
                <option value="LOGOUT">Logout</option>
                <option value="SYNC">CAS Sync</option>
              </select>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Entity Type</span>
              <select
                value={entityTypeFilter}
                onChange={(e) => {
                  setEntityTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded-md border border-blue-200/90 bg-white px-2.5 text-xs text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <option value="">All entity types</option>
                <option value="SalesPerson">Sales Person</option>
                <option value="BranchMapping">Branch Mapping</option>
                <option value="Branch">Branch</option>
                <option value="User">User</option>
              </select>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Source</span>
              <select
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded-md border border-blue-200/90 bg-white px-2.5 text-xs text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <option value="">All sources</option>
                <option value="UI">User Interface</option>
                <option value="CAS_SYNC">CAS Sync</option>
                <option value="API">API</option>
                <option value="SYSTEM">System</option>
              </select>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Timestamp From</span>
              <Input
                type="datetime-local"
                value={timestampFrom}
                max={timestampTo || undefined}
                onChange={(e) => {
                  setTimestampFrom(e.target.value);
                  setPage(1);
                }}
                className="h-9 min-w-0 border-blue-200/90 bg-white px-2 text-xs focus-visible:ring-blue-600"
              />
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Timestamp To</span>
              <Input
                type="datetime-local"
                value={timestampTo}
                min={timestampFrom || undefined}
                onChange={(e) => {
                  setTimestampTo(e.target.value);
                  setPage(1);
                }}
                className="h-9 min-w-0 border-blue-200/90 bg-white px-2 text-xs focus-visible:ring-blue-600"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full min-w-0 max-w-full overflow-hidden border-blue-200/80 bg-white shadow-sm">
        <div className="flex min-w-0 flex-col justify-between gap-2 border-b border-blue-100 bg-blue-50/40 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-blue-700" />
            <h2 className="text-sm font-semibold text-slate-900">Audit log records</h2>
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
              {totalCount} total
            </span>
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

        <div className="w-full overflow-x-auto">
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-blue-100 bg-blue-50/70 hover:bg-blue-50/70">
                <TableHead className="w-[60px] whitespace-nowrap text-xs font-semibold text-blue-950">Sr No</TableHead>
                <TableHead className="w-[18%] whitespace-nowrap text-xs font-semibold text-blue-950">Timestamp</TableHead>
                <TableHead className="w-[22%] whitespace-nowrap text-xs font-semibold text-blue-950">Actor</TableHead>
                <TableHead className="w-[12%] whitespace-nowrap text-xs font-semibold text-blue-950">Action</TableHead>
                <TableHead className="w-[13%] whitespace-nowrap text-xs font-semibold text-blue-950">Entity Type</TableHead>
                <TableHead className="w-[11%] whitespace-nowrap text-xs font-semibold text-blue-950">Entity ID</TableHead>
                <TableHead className="w-[13%] whitespace-nowrap text-xs font-semibold text-blue-950">Source</TableHead>
                <TableHead className="sticky right-0 z-10 w-[96px] whitespace-nowrap border-l border-blue-200/70 bg-blue-50/95 text-right text-xs font-semibold text-blue-950 backdrop-blur">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-28 text-center text-sm text-slate-500">
                    Loading audit logs…
                  </TableCell>
                </TableRow>
              ) : auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <History className="h-6 w-6 text-blue-400" />
                      <p className="text-sm font-medium text-slate-800">No audit logs found</p>
                      <p className="text-xs text-slate-500">Try adjusting the search or filters.</p>
                      {activeFilterCount > 0 && (
                        <Button variant="link" size="sm" className="text-blue-700" onClick={clearFilters}>
                          Clear filters
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                auditLogs.map((log, index) => (
                  <TableRow key={log.id} className="group border-blue-100/70 align-middle hover:bg-blue-50/40">
                    <TableCell className="whitespace-nowrap text-xs text-slate-500">
                      {(page - 1) * pageSize + index + 1}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-slate-800">
                      {formatDate(log.timestamp)}
                    </TableCell>
                    <TableCell className="truncate text-sm text-slate-900" title={log.actor_email || "System"}>
                      {log.actor_email || "System"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        {log.action_display}
                      </span>
                    </TableCell>
                    <TableCell className="truncate text-xs text-slate-800">{log.entity_type}</TableCell>
                    <TableCell className="truncate font-mono text-xs text-slate-800">{log.entity_id}</TableCell>
                    <TableCell className="truncate text-xs text-slate-800">{log.source_display}</TableCell>
                    <TableCell className="sticky right-0 z-10 border-l border-blue-200/70 bg-white text-right group-hover:bg-blue-50/60">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 border-blue-200 px-2 text-xs text-blue-900 hover:bg-blue-50"
                        title="View details"
                        onClick={() => handleViewDetails(log)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5 text-blue-700" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-3 border-t border-blue-100 bg-white px-4 py-3 sm:flex-row sm:items-center">
          <div className="text-xs text-slate-600">
            {showingStart}–{showingEnd} of {totalCount} records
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

      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto border-blue-200/80">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Audit Log Details</DialogTitle>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-slate-500">Timestamp:</span>
                  <p className="mt-1 text-slate-900">{formatDate(selectedLog.timestamp)}</p>
                </div>
                <div>
                  <span className="font-medium text-slate-500">Actor:</span>
                  <p className="mt-1 text-slate-900">{selectedLog.actor_email || "System"}</p>
                </div>
                <div>
                  <span className="font-medium text-slate-500">Action:</span>
                  <p className="mt-1 text-slate-900">{selectedLog.action_display}</p>
                </div>
                <div>
                  <span className="font-medium text-slate-500">Source:</span>
                  <p className="mt-1 text-slate-900">{selectedLog.source_display}</p>
                </div>
                <div>
                  <span className="font-medium text-slate-500">Entity Type:</span>
                  <p className="mt-1 text-slate-900">{selectedLog.entity_type}</p>
                </div>
                <div>
                  <span className="font-medium text-slate-500">Entity ID:</span>
                  <p className="mt-1 font-mono text-slate-900">{selectedLog.entity_id}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">Old Values</h3>
                  {selectedLog.old_values ? (
                    <div className="rounded-md border border-blue-100 bg-blue-50/40 p-3">
                      {Object.entries(selectedLog.old_values).map(([key, value]) => (
                        <div key={key} className="flex gap-2 py-1 text-sm">
                          <span className="min-w-[120px] font-medium text-slate-500">{key}:</span>
                          <span className="break-all text-slate-800">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm italic text-slate-500">N/A (CREATE operation)</p>
                  )}
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">New Values</h3>
                  {selectedLog.new_values ? (
                    <div className="rounded-md border border-blue-100 bg-blue-50/40 p-3">
                      {Object.entries(selectedLog.new_values).map(([key, value]) => (
                        <div key={key} className="flex gap-2 py-1 text-sm">
                          <span className="min-w-[120px] font-medium text-slate-500">{key}:</span>
                          <span className="break-all text-slate-800">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm italic text-slate-500">N/A (DELETE operation)</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}