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
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit Logs</h1>
          <p className="mt-1 text-sm text-muted-foreground">View all system activity and changes for compliance tracking.</p>
        </div>
      </div>

      <Card className="border shadow-sm">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div className="rounded-md bg-primary/10 p-2 text-primary"><SlidersHorizontal className="h-4 w-4" /></div>
              <div>
                <h2 className="text-sm font-semibold">Search & filters</h2>
                <p className="text-xs text-muted-foreground">Refine the audit log list using the fields below.</p>
              </div>
              {activeFilterCount > 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{activeFilterCount} active</span>}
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

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
              <label className="relative block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Search</span>
                <Search className="pointer-events-none absolute left-3 top-[30px] h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Actor email, entity ID…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 pl-8 text-xs"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Action</span>
                <select
                  value={actionFilter}
                  onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Entity Type</span>
                <select
                  value={entityTypeFilter}
                  onChange={(e) => { setEntityTypeFilter(e.target.value); setPage(1); }}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All entity types</option>
                  <option value="SalesPerson">Sales Person</option>
                  <option value="BranchMapping">Branch Mapping</option>
                  <option value="Branch">Branch</option>
                  <option value="User">User</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Source</span>
                <select
                  value={sourceFilter}
                  onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All sources</option>
                  <option value="UI">User Interface</option>
                  <option value="CAS_SYNC">CAS Sync</option>
                  <option value="API">API</option>
                  <option value="SYSTEM">System</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Timestamp From</span>
                <Input
                  type="datetime-local"
                  value={timestampFrom}
                  max={timestampTo || undefined}
                  onChange={(e) => { setTimestampFrom(e.target.value); setPage(1); }}
                  className="h-9 text-xs"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">Timestamp To</span>
                <Input
                  type="datetime-local"
                  value={timestampTo}
                  min={timestampFrom || undefined}
                  onChange={(e) => { setTimestampTo(e.target.value); setPage(1); }}
                  className="h-9 text-xs"
                />
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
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
        <Button variant="outline" size="sm" onClick={exportToExcel} disabled={!totalCount || loading} className="h-8 self-start sm:self-auto">
          <Download className="mr-2 h-3.5 w-3.5" /> Export to Excel
        </Button>
      </div>

      <Card className="overflow-hidden border shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Audit log records</h2>
            <span className="text-xs text-muted-foreground">({totalCount} total)</span>
          </div>
          <div className="text-xs text-muted-foreground">Showing {showingStart}–{showingEnd} of {totalCount}</div>
        </div>

        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-[180px] whitespace-nowrap text-xs">Timestamp</TableHead>
                <TableHead className="min-w-[200px] whitespace-nowrap text-xs">Actor</TableHead>
                <TableHead className="min-w-[120px] whitespace-nowrap text-xs">Action</TableHead>
                <TableHead className="min-w-[150px] whitespace-nowrap text-xs">Entity Type</TableHead>
                <TableHead className="min-w-[150px] whitespace-nowrap text-xs">Entity ID</TableHead>
                <TableHead className="min-w-[120px] whitespace-nowrap text-xs">Source</TableHead>
                <TableHead className="sticky right-0 z-10 min-w-[100px] whitespace-nowrap bg-muted/90 text-right text-xs">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="h-28 text-center text-sm text-muted-foreground">Loading audit logs…</TableCell></TableRow>
              ) : auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <History className="h-6 w-6 text-muted-foreground/50" />
                      <p className="text-sm font-medium">No audit logs found</p>
                      <p className="text-xs text-muted-foreground">Try adjusting the search or filters.</p>
                      {activeFilterCount > 0 && <Button variant="link" size="sm" onClick={clearFilters}>Clear filters</Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ) : auditLogs.map((log) => (
                <TableRow key={log.id} className="align-middle">
                  <TableCell className="whitespace-nowrap text-xs">{formatDate(log.timestamp)}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-sm" title={log.actor_email || "System"}>{log.actor_email || "System"}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs"><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium">{log.action_display}</span></TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{log.entity_type}</TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{log.entity_id}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{log.source_display}</TableCell>
                  <TableCell className="sticky right-0 z-10 bg-background text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" title="View details" onClick={() => handleViewDetails(log)}><Eye className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t px-4 py-3 sm:flex-row sm:items-center">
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

      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Audit Log Details</DialogTitle>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">Timestamp:</span>
                  <p className="mt-1">{formatDate(selectedLog.timestamp)}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Actor:</span>
                  <p className="mt-1">{selectedLog.actor_email || "System"}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Action:</span>
                  <p className="mt-1">{selectedLog.action_display}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Source:</span>
                  <p className="mt-1">{selectedLog.source_display}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Entity Type:</span>
                  <p className="mt-1">{selectedLog.entity_type}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Entity ID:</span>
                  <p className="mt-1 font-mono">{selectedLog.entity_id}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="mb-2 font-semibold text-sm">Old Values</h3>
                  {selectedLog.old_values ? (
                    <div className="rounded-md border bg-muted/50 p-3">
                      {Object.entries(selectedLog.old_values).map(([key, value]) => (
                        <div key={key} className="flex gap-2 text-sm py-1">
                          <span className="font-medium text-muted-foreground min-w-[120px]">{key}:</span>
                          <span className="break-all">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">N/A (CREATE operation)</p>
                  )}
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-sm">New Values</h3>
                  {selectedLog.new_values ? (
                    <div className="rounded-md border bg-muted/50 p-3">
                      {Object.entries(selectedLog.new_values).map(([key, value]) => (
                        <div key={key} className="flex gap-2 text-sm py-1">
                          <span className="font-medium text-muted-foreground min-w-[120px]">{key}:</span>
                          <span className="break-all">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">N/A (DELETE operation)</p>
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
