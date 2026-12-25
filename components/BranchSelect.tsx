"use client";

import { useState, useEffect } from "react";
import { branchesApi } from "@/lib/api";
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

  useEffect(() => {
    let cancelled = false;
    const debounceTimer = setTimeout(async () => {
      const query = searchTerm.trim();
      if (!query) {
        setBranches([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await branchesApi.list({
          branch_name__icontains: query,
          page_size: 50,
        });
        if (!cancelled) setBranches(response.results.filter(branch => branch.is_active));
      } catch (error) {
        console.error('Error fetching branches:', error);
        if (!cancelled) setBranches([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(debounceTimer);
    };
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
        <PopoverContent className="w-[300px] p-0 z-50" align="start" side="bottom" sideOffset={4}>
          <div className="p-2">
            <Input
              placeholder="Search branches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-2"
            />
            {loading ? (
              <div className="text-center py-2 text-sm text-gray-500">Loading...</div>
            ) : !searchTerm.trim() ? (
              <div className="text-center py-2 text-sm text-gray-500">Start typing to search branches</div>
            ) : filteredBranches.length === 0 ? (
              <div className="text-center py-2 text-sm text-gray-500">No branches found</div>
            ) : (
              <div className="max-h-48 overflow-y-auto">
                {filteredBranches.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => handleAddBranch(branch.branch_name)}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
                  >
                    <div className="font-medium">{branch.branch_name}</div>
                    {branch.branch_code && (
                      <div className="text-xs text-gray-500">{branch.branch_code}</div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}


interface WorkingBranchSelectProps {
  value: string;
  onChange: (branchName: string) => void;
  error?: string;
}

export function WorkingBranchSelect({ value, onChange, error }: WorkingBranchSelectProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = searchTerm.trim();
    if (!open || !query) {
      setBranches([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await branchesApi.list({ branch_name__icontains: query, page_size: 50 });
        if (!cancelled) setBranches(response.results.filter(branch => branch.is_active));
      } catch (err) {
        console.error("Error searching working branches:", err);
        if (!cancelled) setBranches([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchTerm, open]);

  return (
    <div className="space-y-1">
      <Popover open={open} onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setSearchTerm("");
      }}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" className={`w-full justify-start text-left font-normal ${error ? "border-red-500" : ""}`}>
            <span className={value ? "text-foreground" : "text-muted-foreground"}>{value || "Search and select working branch..."}</span>
            <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-2 z-50" align="start">
          <Input
            autoFocus
            placeholder="Type branch name..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="mb-2"
          />
          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <p className="py-2 text-center text-sm text-muted-foreground">Searching branches...</p>
            ) : !searchTerm.trim() ? (
              <p className="py-2 text-center text-sm text-muted-foreground">Start typing to search branches</p>
            ) : branches.length === 0 ? (
              <p className="py-2 text-center text-sm text-muted-foreground">No branches found</p>
            ) : branches.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => {
                  onChange(branch.branch_name);
                  setOpen(false);
                  setSearchTerm("");
                }}
                className="w-full rounded px-3 py-2 text-left hover:bg-gray-100"
              >
                <span className="block font-medium">{branch.branch_name}</span>
                {branch.branch_code && <span className="block text-xs text-gray-500">{branch.branch_code}</span>}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
