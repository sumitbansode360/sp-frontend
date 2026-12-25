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
    <main className="space-y-5 p-4 md:p-6">
      <div className="flex items-start gap-3">
        <Link href="/salespersons">
          <Button variant="outline" size="sm"><ArrowLeft className="mr-2 h-4 w-4" />Back to SP Master</Button>
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">Branch Mapping History</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {salesperson ? `${salesperson.sp_unique_id} · ${salesperson.first_name} ${salesperson.middle_name || ""} ${salesperson.last_name}` : "Loading salesperson..."}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Branch Mappings</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search branch name or code..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} className="pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-10 rounded-md border bg-background px-3 text-sm">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </CardContent>
      </Card>

      <div className="overflow-hidden rounded-lg border bg-background">
        {loading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Loading branch mappings...</div>
        ) : (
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
              {mappings.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No branch mappings found.</TableCell></TableRow>
              ) : mappings.map((mapping) => (
                <TableRow key={mapping.id}>
                  <TableCell className="font-medium">{mapping.branch_name}</TableCell>
                  <TableCell>{mapping.branch_code || "-"}</TableCell>
                  <TableCell>{formatDate(mapping.effective_from)}</TableCell>
                  <TableCell>{formatDate(mapping.effective_to)}</TableCell>
                  <TableCell><Badge variant={mapping.status === "Active" ? "default" : "secondary"}>{mapping.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-muted-foreground">
          <span>{totalCount === 0 ? "0 results" : `Showing ${((page - 1) * pageSize) + 1}–${Math.min(page * pageSize, totalCount)} of ${totalCount}`}</span>
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="h-8 rounded-md border bg-background px-2">
            <option value={10}>10 per page</option><option value={25}>25 per page</option><option value={50}>50 per page</option><option value={100}>100 per page</option>
          </select>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}><ChevronLeft className="h-4 w-4" />Previous</Button>
            <span className="px-1">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next<ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}
      </div>
    </main>
  );
}
