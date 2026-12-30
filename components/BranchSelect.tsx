
"use client";

import { useState, useEffect } from "react";
import { branchesApi } from "@/lib/api";
import { Branch } from "@/types/branch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { X, ChevronDown, Check } from "lucide-react";

interface BranchSelectProps {
  selectedBranches: string[];
  onBranchesChange: (branches: string[]) => void;
  disabled?: boolean;
}

export default function BranchSelect({
  selectedBranches,
  onBranchesChange,
  disabled = false,
}: BranchSelectProps) {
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

        if (!cancelled) {
          setBranches(
            response.results.filter(branch => branch.is_active)
          );
        }
      } catch (error) {
        console.error("Error fetching branches:", error);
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
    if (selectedBranches.includes(branchName)) {
      onBranchesChange(
        selectedBranches.filter(branch => branch !== branchName)
      );
    } else {
      onBranchesChange([...selectedBranches, branchName]);
    }
  };

  const handleRemoveBranch = (branchName: string) => {
    onBranchesChange(
      selectedBranches.filter(b => b !== branchName)
    );
  };

  const handleSelectAll = () => {
    const allSelected = branches.every(branch =>
      selectedBranches.includes(branch.branch_name)
    );

    if (allSelected) {
      onBranchesChange(
        selectedBranches.filter(
          name => !branches.some(branch => branch.branch_name === name)
        )
      );
    } else {
      const newSelection = [
        ...selectedBranches,
        ...branches
          .filter(branch => !selectedBranches.includes(branch.branch_name))
          .map(branch => branch.branch_name),
      ];

      onBranchesChange(newSelection);
    }
  };

  const filteredBranches = branches;

  const allSelected =
    filteredBranches.length > 0 &&
    filteredBranches.every(branch =>
      selectedBranches.includes(branch.branch_name)
    );

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between text-left font-normal h-auto min-h-10 py-2"
            disabled={disabled}
          >
            <div className="flex flex-1 flex-wrap items-center gap-1.5">
              {selectedBranches.length === 0 ? (
                <span className="text-muted-foreground">
                  Select branches...
                </span>
              ) : (
                selectedBranches.map(branchName => (
                  <Badge
                    key={branchName}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {branchName}

                    {!disabled && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={e => {
                          e.stopPropagation();
                          handleRemoveBranch(branchName);
                        }}
                        onKeyDown={e => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveBranch(branchName);
                          }
                        }}
                        className="ml-1 cursor-pointer rounded-full hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </span>
                    )}
                  </Badge>
                ))
              )}
            </div>

            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[340px] p-0 z-50"
          align="start"
          side="bottom"
          sideOffset={4}
        >
          <div className="p-2">
            <Input
              placeholder="Search branches..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="mb-2"
            />

            {loading ? (
              <div className="py-3 text-center text-sm text-muted-foreground">
                Loading...
              </div>
            ) : !searchTerm.trim() ? (
              <div className="py-3 text-center text-sm text-muted-foreground">
                Start typing to search branches
              </div>
            ) : filteredBranches.length === 0 ? (
              <div className="py-3 text-center text-sm text-muted-foreground">
                No branches found
              </div>
            ) : (
              <>
                {/* Select All */}
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="flex w-full items-center gap-3 rounded-md border-b px-3 py-2.5 text-left text-sm font-medium hover:bg-accent"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                      allSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-gray-400 bg-background"
                    }`}
                  >
                    {allSelected && <Check className="h-3 w-3" />}
                  </span>

                  Select All ({filteredBranches.length})
                </button>

                {/* Branch List */}
                <div className="max-h-56 overflow-y-auto">
                  {filteredBranches.map(branch => {
                    const isSelected = selectedBranches.includes(
                      branch.branch_name
                    );

                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() =>
                          handleAddBranch(branch.branch_name)
                        }
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-accent"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-gray-400 bg-background"
                          }`}
                        >
                          {isSelected && (
                            <Check className="h-3 w-3" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="font-medium">
                            {branch.branch_name}
                          </div>

                          {branch.branch_code && (
                            <div className="text-xs text-muted-foreground">
                              {branch.branch_code}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {selectedBranches.length > 0 && (
              <div className="mt-2 flex items-center justify-between border-t pt-2">
                <span className="text-xs text-muted-foreground">
                  {selectedBranches.length} branch(es) selected
                </span>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onBranchesChange([])}
                >
                  Clear all
                </Button>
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

export function WorkingBranchSelect({
  value,
  onChange,
  error,
}: WorkingBranchSelectProps) {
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
        const response = await branchesApi.list({
          branch_name__icontains: query,
          page_size: 50,
        });

        if (!cancelled) {
          setBranches(
            response.results.filter(branch => branch.is_active)
          );
        }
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
      <Popover
        open={open}
        onOpenChange={nextOpen => {
          setOpen(nextOpen);
          if (!nextOpen) setSearchTerm("");
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={`w-full justify-between text-left font-normal h-10 ${
              error ? "border-red-500" : ""
            }`}
          >
            <span
              className={value ? "text-foreground" : "text-muted-foreground"}
            >
              {value || "Search and select working branch..."}
            </span>

            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[300px] p-2 z-50"
          align="start"
        >
          <Input
            autoFocus
            placeholder="Type branch name..."
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
            className="mb-2"
          />

          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <p className="py-3 text-center text-sm text-muted-foreground">
                Searching branches...
              </p>
            ) : !searchTerm.trim() ? (
              <p className="py-3 text-center text-sm text-muted-foreground">
                Start typing to search branches
              </p>
            ) : branches.length === 0 ? (
              <p className="py-3 text-center text-sm text-muted-foreground">
                No branches found
              </p>
            ) : (
              branches.map(branch => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    onChange(branch.branch_name);
                    setOpen(false);
                    setSearchTerm("");
                  }}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left hover:bg-accent"
                >
                  <div>
                    <span className="block font-medium">
                      {branch.branch_name}
                    </span>

                    {branch.branch_code && (
                      <span className="block text-xs text-muted-foreground">
                        {branch.branch_code}
                      </span>
                    )}
                  </div>

                  {value === branch.branch_name && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}
