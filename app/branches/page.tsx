"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { branchesApi } from "@/lib/api";
import { Branch } from "@/types/branch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export default function BranchesPage() {
  const { isAuthenticated } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const response = await branchesApi.list({
        search: searchTerm,
        page,
        page_size: pageSize,
      });
      setBranches(response.results);
      setTotalCount(response.count);
    } catch (error) {
      console.error('Error fetching branches:', error);
      toast.error('Failed to fetch branches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBranches();
    }
  }, [isAuthenticated, searchTerm, page, pageSize]);

  if (!isAuthenticated) {
    return <div className="p-8">Please login to view branches.</div>;
  }

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
      <div className="min-h-screen bg-gradient-to-br from-[#e6f1fc] via-[#eef6fe] to-[#dcebfd] p-4 sm:p-6 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#071d3a]">
              Branch Master
            </h1>
            {/* <p className="mt-1 text-sm text-slate-500">
              Manage and view corporate branch locations synced from CAS
            </p> */}
          </div>
        </div>
  
        {/* Main Table Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          {/* Card Header & Search Toolbar */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#071d3a]">Branch List</h2>
              <p className="text-xs text-slate-500">
                Search and review synced branch records
              </p>
            </div>
  
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by branch name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-[#071d3a] placeholder:text-slate-400 focus:border-[#0052cc] focus:bg-white focus:ring-2 focus:ring-[#0052cc]/15"
              />
            </div>
          </div>
  
          {/* Table Content */}
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              Loading branches...
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-slate-100 bg-slate-50/70">
                      <TableHead className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Branch Name
                      </TableHead>
                      <TableHead className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Branch Code
                      </TableHead>
                      <TableHead className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Status
                      </TableHead>
                      <TableHead className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Last Synced
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {branches.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="px-5 py-12 text-center text-sm text-slate-500"
                        >
                          No branches found
                        </TableCell>
                      </TableRow>
                    ) : (
                      branches.map((branch) => (
                        <TableRow
                          key={branch.id}
                          className="border-b border-slate-100/80 transition hover:bg-[#eef4fc]/40"
                        >
                          <TableCell className="px-5 py-3.5 text-sm font-semibold text-[#071d3a]">
                            {branch.branch_name}
                          </TableCell>
                          <TableCell className="px-5 py-3.5 text-sm font-mono text-slate-600">
                            {branch.branch_code || "-"}
                          </TableCell>
                          <TableCell className="px-5 py-3.5">
                            <Badge
                              variant={branch.is_active ? "default" : "secondary"}
                              className={
                                branch.is_active
                                  ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                                  : "rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600"
                              }
                            >
                              {branch.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-5 py-3.5 text-sm text-slate-600">
                            {branch.last_synced_at
                              ? new Date(branch.last_synced_at).toLocaleString()
                              : "Never"}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
  
              {/* Pagination Footer */}
              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-xs text-slate-500">
                    Showing{" "}
                    <strong className="font-semibold text-[#071d3a]">
                      {totalCount === 0 ? 0 : (page - 1) * pageSize + 1}
                    </strong>{" "}
                    to{" "}
                    <strong className="font-semibold text-[#071d3a]">
                      {Math.min(page * pageSize, totalCount)}
                    </strong>{" "}
                    of{" "}
                    <strong className="font-semibold text-[#071d3a]">
                      {totalCount}
                    </strong>
                  </div>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 outline-none focus:border-[#0052cc]"
                  >
                    <option value="10">10 per page</option>
                    <option value="25">25 per page</option>
                    <option value="50">50 per page</option>
                    <option value="100">100 per page</option>
                  </select>
                </div>
  
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="gap-1 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <span className="px-2 text-xs font-medium text-slate-600">
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="gap-1 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }