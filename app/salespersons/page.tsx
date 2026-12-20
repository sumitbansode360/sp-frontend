"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import { SalesPerson } from "@/types/salesperson";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Eye, Pencil } from "lucide-react";
import { toast } from "sonner";
import SPCreateModal from "@/components/SPCreateModal";
import SPDetailModal from "@/components/SPDetailModal";
import SPEditModal from "@/components/SPEditModal";

export default function SalesPersonsPage() {
  const { isAuthenticated } = useAuth();
  const [salespersons, setSalespersons] = useState<SalesPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [branchFilter, setBranchFilter] = useState<string>("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSP, setSelectedSP] = useState<SalesPerson | null>(null);

  const fetchSalesPersons = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (branchFilter) params.branch = branchFilter;

      const response = await api.get('/api/salespersons/', { params });
      setSalespersons(response.data.results);
    } catch (error) {
      console.error('Error fetching salespersons:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSalesPersons();
    }
  }, [isAuthenticated, searchTerm, statusFilter, branchFilter]);

  const handleView = async (sp: SalesPerson) => {
    try {
      const response = await api.get(`/api/salespersons/${sp.id}/`);
      setSelectedSP(response.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error fetching salesperson details:', error);
      toast.error('Failed to fetch salesperson details');
    }
  };

  const handleEdit = async (sp: SalesPerson) => {
    try {
      const response = await api.get(`/api/salespersons/${sp.id}/`);
      setSelectedSP(response.data);
      setShowEditModal(true);
    } catch (error) {
      console.error('Error fetching salesperson details:', error);
      toast.error('Failed to fetch salesperson details');
    }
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

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Sales Person Master</h1>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Sales Person
        </Button>
      </div>

      <div className="mb-4 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by SP ID, Name, or IRDAI URN..."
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
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SP ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>IRDAI URN</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Branches</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {salespersons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  No salespersons found
                </TableCell>
              </TableRow>
            ) : (
              salespersons.map((sp) => (
                <TableRow key={sp.id}>
                  <TableCell className="font-medium">{sp.sp_unique_id}</TableCell>
                  <TableCell>{sp.sp_name}</TableCell>
                  <TableCell>{sp.irdai_urn}</TableCell>
                  <TableCell>{sp.mobile_number}</TableCell>
                  <TableCell>{sp.email_id}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(sp.status)}>
                      {sp.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {sp.branches?.map((branch) => (
                        <Badge key={branch} variant="outline" className="text-xs">
                          {branch}
                        </Badge>
                      ))}
                    </div>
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
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(sp)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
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
    </div>
  );
}
