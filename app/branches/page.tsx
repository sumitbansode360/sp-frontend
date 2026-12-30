"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { branchesApi } from "@/lib/api";
import { Branch } from "@/types/branch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, ChevronLeft, ChevronRight, RotateCcw, Building2 } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function BranchesPage() {
  const { isAuthenticated } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [states, setStates] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const fetchStates = async () => {
    try {
      setLoadingStates(true);
      const response = await branchesApi.getStates();
      setStates(response);
    } catch (error) {
      console.error('Error fetching states:', error);
      toast.error('Failed to fetch states');
    } finally {
      setLoadingStates(false);
    }
  };

  const fetchCities = async (state: string) => {
    if (!state) {
      setCities([]);
      return;
    }
    try {
      setLoadingCities(true);
      const response = await branchesApi.getCities(state);
      setCities(response);
    } catch (error) {
      console.error('Error fetching cities:', error);
      toast.error('Failed to fetch cities');
    } finally {
      setLoadingCities(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchStates();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (stateFilter) {
      fetchCities(stateFilter);
    } else {
      setCities([]);
      setCityFilter("");
    }
  }, [stateFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const params: Record<string, unknown> = {
        search: debouncedSearch,
        page,
        page_size: pageSize,
      };
      if (stateFilter) params.state = stateFilter;
      if (cityFilter) params.city = cityFilter;
      const response = await branchesApi.list(params);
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
  }, [isAuthenticated, debouncedSearch, stateFilter, cityFilter, page, pageSize]);

  const activeFilterCount = [
    debouncedSearch, stateFilter, cityFilter,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setStateFilter("");
    setCityFilter("");
    setCities([]);
    setPage(1);
  };

  if (!isAuthenticated) {
    return <div className="p-8 text-sm text-muted-foreground">Please login to view branches.</div>;
  }

  const totalPages = Math.ceil(totalCount / pageSize);
  const showingStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingEnd = Math.min(page * pageSize, totalCount);

  return (
    <div className="min-h-screen w-full max-w-full space-y-4 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xs text-slate-500">Home / Branch Master</div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Branch Master</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Manage and view corporate branch locations synced from CAS
          </p>
        </div>
      </div>

      <Card className="w-full min-w-0 max-w-full border-blue-200/80 bg-white shadow-sm">
        <CardContent className="min-w-0 space-y-3 p-3 sm:p-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div className="rounded-md bg-blue-50 p-2 text-blue-700">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Search &amp; Filters</h2>
                <p className="text-xs text-slate-500">Refine the branch list using the fields below.</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              disabled={activeFilterCount === 0}
              className="border-blue-200/90 bg-white text-slate-800 hover:bg-blue-50"
            >
              <RotateCcw className="mr-2 h-3.5 w-3.5 text-blue-700" /> Clear filters
            </Button>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-4">
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">Search Branch</span>
              <span className="relative block">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-blue-700/70"
                />
                <Input
                  placeholder="Branch name or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 w-full border-blue-200/90 bg-white pl-8 text-xs focus-visible:ring-blue-600"
                />
              </span>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">State</span>
              <Select
                value={stateFilter}
                onValueChange={(value) => {
                  setStateFilter(value);
                  setCityFilter("");
                  setPage(1);
                }}
                disabled={loadingStates}
              >
                <SelectTrigger className="h-9 w-full border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600">
                  <SelectValue placeholder="All states" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All states</SelectItem>
                  {states.map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">City</span>
              <Select
                value={cityFilter}
                onValueChange={(value) => {
                  setCityFilter(value);
                  setPage(1);
                }}
                disabled={!stateFilter || loadingCities}
              >
                <SelectTrigger className="h-9 w-full border-blue-200/90 bg-white text-xs focus-visible:ring-blue-600">
                  <SelectValue placeholder={stateFilter ? "Select city" : "Select state first"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All cities</SelectItem>
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full min-w-0 max-w-full overflow-hidden border-blue-200/80 bg-white shadow-sm">
        <div className="flex min-w-0 flex-col justify-between gap-2 border-b border-blue-100 bg-blue-50/40 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-700" />
            <h2 className="text-sm font-semibold text-slate-900">Branch Records</h2>
            <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">{totalCount} total</Badge>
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

        <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
          <Table className="w-full table-auto">
            <TableHeader>
              <TableRow className="border-blue-100 bg-blue-50/70 hover:bg-blue-50/70">
                <TableHead className="px-2 text-xs font-semibold text-blue-950">Sr No.</TableHead>
                <TableHead className="min-w-[180px] max-w-[250px] px-2 text-xs font-semibold text-blue-950">Branch Name</TableHead>
                <TableHead className="min-w-[100px] max-w-[150px] px-2 text-xs font-semibold text-blue-950">Branch Code</TableHead>
                <TableHead className="min-w-[120px] max-w-[180px] px-2 text-xs font-semibold text-blue-950">State</TableHead>
                <TableHead className="min-w-[120px] max-w-[180px] px-2 text-xs font-semibold text-blue-950">City</TableHead>
                <TableHead className="px-2 text-xs font-semibold text-blue-950">Status</TableHead>
                <TableHead className="px-2 text-xs font-semibold text-blue-950">Last Synced</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-2 py-12 text-center text-sm text-slate-500">
                    Loading branches...
                  </TableCell>
                </TableRow>
              ) : branches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-2 py-12 text-center text-sm text-slate-500">
                    No branches found
                  </TableCell>
                </TableRow>
              ) : (
                branches.map((branch, index) => (
                  <TableRow
                    key={branch.id}
                    className="border-blue-50/80 transition hover:bg-blue-50/40"
                  >
                    <TableCell className="px-2 py-3 text-xs text-slate-700">
                      {(page - 1) * pageSize + index + 1}
                    </TableCell>
                    <TableCell className="min-w-[180px] max-w-[250px] px-2 py-3 text-xs font-medium text-slate-900">
                      {branch.branch_name}
                    </TableCell>
                    <TableCell className="min-w-[100px] max-w-[150px] px-2 py-3 text-xs font-mono text-slate-600">
                      {branch.branch_code || "-"}
                    </TableCell>
                    <TableCell className="min-w-[120px] max-w-[180px] px-2 py-3 text-xs text-slate-700">
                      {branch.state || "-"}
                    </TableCell>
                    <TableCell className="min-w-[120px] max-w-[180px] px-2 py-3 text-xs text-slate-700">
                      {branch.city || "-"}
                    </TableCell>
                    <TableCell className="px-2 py-3">
                      <Badge
                        variant={branch.is_active ? "default" : "secondary"}
                        className={
                          branch.is_active
                            ? "rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700"
                            : "rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-600"
                        }
                      >
                        {branch.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-2 py-3 text-xs text-slate-600">
                      {branch.last_synced_at
                        ? new Date(branch.last_synced_at).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "Never"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col gap-2 border-t border-blue-100 bg-blue-50/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-600">
              Page {page} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-8 gap-1 rounded-md border-blue-200 bg-white text-xs font-medium text-slate-700 hover:bg-blue-50 disabled:opacity-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="h-8 gap-1 rounded-md border-blue-200 bg-white text-xs font-medium text-slate-700 hover:bg-blue-50 disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
