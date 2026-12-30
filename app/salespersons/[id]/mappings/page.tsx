"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { salespersonsApi } from "@/lib/api";
import { BranchMapping, BranchMappingListResponse, SalesPerson } from "@/types/salesperson";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function BranchMappingsPage({ params }: { params: { id: string } }) {
  const { isAuthenticated } = useAuth();
  const [salesperson, setSalesperson] = useState<SalesPerson | null>(null);
  const [mappings, setMappings] = useState<BranchMapping[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const loadSalesperson = async () => {
      try {
        const response = await salespersonsApi.get(params.id);
        if (!cancelled) setSalesperson(response);
      } catch (error) {
        console.error("Error fetching salesperson:", error);
        toast.error("Failed to fetch salesperson");
      }
    };
    loadSalesperson();
    return () => { cancelled = true; };
  }, [isAuthenticated, params.id]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const loadMappings = async () => {
      setLoading(true);
      try {
        const apiParams: { page: number; page_size: number; search?: string; status?: string } = {
          page,
          page_size: pageSize,
        };
        if (searchTerm.trim()) apiParams.search = searchTerm.trim();
        if (statusFilter) apiParams.status = statusFilter;
        const response: BranchMappingListResponse = await salespersonsApi.getMappings(params.id, apiParams);
        if (!cancelled) {
          setMappings(response.results);
          setTotalCount(response.count);
        }
      } catch (error) {
        console.error("Error fetching mappings:", error);
        if (!cancelled) toast.error("Failed to fetch branch mappings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadMappings();
    return () => { cancelled = true; };
  }, [isAuthenticated, params.id, searchTerm, statusFilter, page, pageSize]);

  if (!isAuthenticated) return <div className="p-6 text-sm">Please login to view branch mappings.</div>;

  const totalPages = Math.ceil(totalCount / pageSize);
  const formatDate = (value: string | null) => value ? new Date(value).toLocaleDateString() : "Present";

  return (
  <main className="min-h-screen w-full max-w-full space-y-5 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-start gap-3">
        <Link href="/salespersons">
          <Button
            variant="outline"
            size="sm"
            className="border-blue-200 bg-blue-50/60 text-blue-900 hover:bg-blue-100/70"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to SP Master
          </Button>
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-slate-900">Branch Mapping History</h1>
          <p className="mt-0.5 truncate text-sm text-slate-600">
            {salesperson
              ? `${salesperson.sp_unique_id} · ${salesperson.first_name} ${salesperson.middle_name || ""} ${salesperson.last_name}`
              : "Loading salesperson..."}
          </p>
        </div>
      </div>
      <Badge className="bg-blue-700 text-white hover:bg-blue-700">
        {totalCount} Mappings
      </Badge>
    </div>

    <Card className="border-blue-200/80 bg-white shadow-sm">
      <CardHeader className="border-b border-blue-100 bg-blue-50/50 pb-3">
        <CardTitle className="text-base text-slate-900">Branch Mappings</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-700/70" />
          <Input
            placeholder="Search branch name or code..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="border-blue-200/90 bg-white pl-9 focus-visible:ring-blue-600"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-10 w-[140px] border-blue-200/90 bg-white text-sm text-slate-800 focus-visible:ring-blue-600">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Status</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </CardContent>
    </Card>

    <div className="w-full overflow-x-auto rounded-xl border border-blue-200/80 bg-white shadow-sm">
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading branch mappings...</div>
      ) : (
        <Table className="w-full table-fixed">
          <TableHeader>
            <TableRow className="border-blue-100 bg-blue-50/80 hover:bg-blue-50/80">
              <TableHead className="w-[38%] text-xs font-semibold text-blue-950">Branch Name</TableHead>
              <TableHead className="w-[16%] text-xs font-semibold text-blue-950">Branch Code</TableHead>
              <TableHead className="w-[17%] text-xs font-semibold text-blue-950">Effective From</TableHead>
              <TableHead className="w-[17%] text-xs font-semibold text-blue-950">Effective To</TableHead>
              <TableHead className="w-[12%] text-xs font-semibold text-blue-950">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mappings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-slate-500">
                  No branch mappings found.
                </TableCell>
              </TableRow>
            ) : (
              mappings.map((mapping) => (
                <TableRow key={mapping.id} className="border-blue-100/70 hover:bg-blue-50/40">
                  <TableCell className="truncate font-medium text-slate-900" title={mapping.branch_name || ""}>
                    {mapping.branch_name}
                  </TableCell>
                  <TableCell className="truncate text-slate-700" title={mapping.branch_code || ""}>
                    {mapping.branch_code || "-"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-slate-700">
                    {formatDate(mapping.effective_from)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-slate-700">
                    {formatDate(mapping.effective_to)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className={
                        mapping.status === "Active"
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-yellow-200 bg-yellow-50 text-yellow-700"
                      }
                    >
                      {mapping.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </div>

    <div className="flex flex-col gap-3 rounded-xl border border-blue-200/80 bg-white px-4 py-3 text-sm shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-slate-600">
        <span>
          {totalCount === 0
            ? "0 results"
            : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, totalCount)} of ${totalCount}`}
        </span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => {
            setPageSize(Number(value));
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-[120px] border-blue-200/90 bg-blue-50/40 text-slate-800 focus-visible:ring-blue-600">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10 per page</SelectItem>
            <SelectItem value="25">25 per page</SelectItem>
            <SelectItem value="50">50 per page</SelectItem>
            <SelectItem value="100">100 per page</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-blue-200 text-blue-900 hover:bg-blue-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="px-1 text-slate-700">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="border-blue-200 text-blue-900 hover:bg-blue-50"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  </main>
);
}
