"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { Branch } from "@/types/branch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { X, ChevronDown } from "lucide-react";

interface BranchSelectProps {
  selectedBranches: string[];
  onBranchesChange: (branches: string[]) => void;
  disabled?: boolean;
}

export default function BranchSelect({ selectedBranches, onBranchesChange, disabled = false }: BranchSelectProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchBranches = async () => {
    if (searchTerm.length < 1) {
      setBranches([]);
      return;
    }

    setLoading(true);
    try {
      const response = await api.get('/api/branches/', {
        params: { branch_name__icontains: searchTerm, is_active: true }
      });
      setBranches(response.data.results);
    } catch (error) {
      console.error('Error fetching branches:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchBranches();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handleAddBranch = (branchName: string) => {
    if (!selectedBranches.includes(branchName)) {
      onBranchesChange([...selectedBranches, branchName]);
    }
    setSearchTerm("");
    setBranches([]);
  };

  const handleRemoveBranch = (branchName: string) => {
    onBranchesChange(selectedBranches.filter(b => b !== branchName));
  };

  const filteredBranches = branches.filter(
    branch => !selectedBranches.includes(branch.branch_name)
  );

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start text-left font-normal h-auto py-2"
            disabled={disabled}
          >
            <div className="flex flex-wrap gap-1 w-full">
              {selectedBranches.length === 0 ? (
                <span className="text-gray-500">Select branches...</span>
              ) : (
                selectedBranches.map((branchName) => (
                  <Badge key={branchName} variant="secondary" className="mr-1">
                    {branchName}
                    {!disabled && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveBranch(branchName);
                        }}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </Badge>
                ))
              )}
            </div>
            <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <div className="p-2">
            <Input
              placeholder="Search branches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-2"
            />
            {loading ? (
              <div className="text-center py-4 text-sm text-gray-500">Loading...</div>
            ) : filteredBranches.length === 0 ? (
              <div className="text-center py-4 text-sm text-gray-500">
                {searchTerm ? 'No branches found' : 'Type to search branches'}
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto">
                {filteredBranches.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => handleAddBranch(branch.branch_name)}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm"
                  >
                    {branch.branch_name}
                    {branch.branch_code && (
                      <span className="text-gray-500 ml-2">({branch.branch_code})</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {selectedBranches.length === 0 && (
        <p className="text-sm text-red-500">At least one branch is required</p>
      )}
    </div>
  );
}
