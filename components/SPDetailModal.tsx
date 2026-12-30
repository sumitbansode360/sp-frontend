"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SalesPerson } from "@/types/salesperson";
import { salespersonsApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Download, ImageOff, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

interface SPDetailModalProps {
  salesperson: SalesPerson;
  onClose: () => void;
}

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
};

function DetailItem({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <p className="text-xs font-medium text-slate-600">{label}</p>
      <p className="break-words text-sm font-medium text-slate-900">{value === null || value === undefined || value === "" ? "-" : value}</p>
    </div>
  );
}

export default function SPDetailModal({ salesperson, onClose }: SPDetailModalProps) {
  const { hasPermission } = useAuth();
  const [panUrl, setPanUrl] = useState<string | null>(null);
  const [panLoading, setPanLoading] = useState(false);
  const [downloadingPan, setDownloadingPan] = useState(false);
  const [eSignUrl, setESignUrl] = useState<string | null>(null);
  const [eSignLoading, setESignLoading] = useState(false);
  const [downloadingESign, setDownloadingESign] = useState(false);
  const [showAllMappings, setShowAllMappings] = useState(false);
  const canViewPanCard = hasPermission("view_pan_card");
  const canViewESign = hasPermission("view_pan_card"); // Use same permission as PAN card

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const loadPanCard = async () => {
      if (!salesperson.has_pan_card || !canViewPanCard) return;
      setPanLoading(true);
      try {
        const blob = await salespersonsApi.downloadPanCard(salesperson.id);
        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob);
          setPanUrl(objectUrl);
        }
      } catch (error) {
        console.error("Error loading PAN card preview:", error);
      } finally {
        if (!cancelled) setPanLoading(false);
      }
    };

    loadPanCard();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [salesperson.id, salesperson.has_pan_card, canViewPanCard]);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const loadESign = async () => {
      if (!salesperson.has_e_sign || !canViewESign) return;
      setESignLoading(true);
      try {
        const blob = await salespersonsApi.downloadESign(salesperson.id);
        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob);
          setESignUrl(objectUrl);
        }
      } catch (error) {
        console.error("Error loading e-sign preview:", error);
      } finally {
        if (!cancelled) setESignLoading(false);
      }
    };

    loadESign();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [salesperson.id, salesperson.has_e_sign, canViewESign]);

  const handleDownloadPanCard = async () => {
    if (!canViewPanCard) {
      toast.error("You do not have permission to view PAN cards");
      return;
    }
    setDownloadingPan(true);
    try {
      const blob = await salespersonsApi.downloadPanCard(salesperson.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `pan_card_${salesperson.sp_unique_id}.jpg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("PAN card downloaded successfully");
    } catch (error) {
      console.error("Error downloading PAN card:", error);
      toast.error("Failed to download PAN card");
    } finally {
      setDownloadingPan(false);
    }
  };

  const handleDownloadESign = async () => {
    if (!canViewESign) {
      toast.error("You do not have permission to view e-signs");
      return;
    }
    setDownloadingESign(true);
    try {
      const blob = await salespersonsApi.downloadESign(salesperson.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `e_sign_${salesperson.sp_unique_id}.jpg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("E-sign downloaded successfully");
    } catch (error) {
      console.error("Error downloading e-sign:", error);
      toast.error("Failed to download e-sign");
    } finally {
      setDownloadingESign(false);
    }
  };

  const mappings = salesperson.branch_mappings || [];
  const INITIAL_MAPPINGS_COUNT = 5;
  const displayedMappings = showAllMappings ? mappings : mappings.slice(0, INITIAL_MAPPINGS_COUNT);
  const getStatusBadgeVariant = (status: string) => {
    if (status === "Active") return "default";
    if (status === "Exited") return "destructive";
    return "secondary";
  };

  const getStatusColor = (status: string) => {
    if (status === "Active") return "border-green-200 bg-green-50 text-green-700";
    if (status === "Exited") return "border-red-200 bg-red-50 text-red-700";
    return "border-yellow-200 bg-yellow-50 text-yellow-700";
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-4xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-lg text-slate-900">Sales Person Details</DialogTitle>
          <p className="text-xs text-slate-500">{salesperson.sp_unique_id}</p>
        </DialogHeader>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Personal & Contact Information</h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-blue-200/80 bg-blue-50/20 p-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="SP Unique ID" value={salesperson.sp_unique_id} />
            <DetailItem label="First Name" value={salesperson.first_name} />
            <DetailItem label="Middle Name" value={salesperson.middle_name} />
            <DetailItem label="Last Name" value={salesperson.last_name} />
            <DetailItem label="Mobile Number" value={salesperson.mobile_number} />
            <DetailItem label="Email ID" value={salesperson.email_id} />
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Employment & Certification</h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-blue-200/80 bg-blue-50/20 p-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Training ID" value={salesperson.training_id} />
            <DetailItem label="Working Branch" value={salesperson.current_working_branch} />
            <DetailItem label="Working Branch Code" value={salesperson.current_working_branch_code} />
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-600">Status</p>
              <Badge
                variant="outline"
                className={getStatusColor(salesperson.status)}
              >
                {salesperson.status}
              </Badge>
            </div>
            <DetailItem label="IRDAI URN" value={salesperson.irdai_urn} />
            <DetailItem label="Effective Date" value={formatDate(salesperson.effective_date)} />
            <DetailItem label="Certificate Expiry Date" value={formatDate(salesperson.certificate_expiry_date)} />
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Identity Information</h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-blue-200/80 bg-blue-50/20 p-3 sm:grid-cols-2">
            <DetailItem label="PAN Number" value={salesperson.pan_number} />
            <DetailItem label="Aadhaar Number" value={salesperson.aadhaar_number} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-blue-200/80 bg-blue-50/20 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">PAN Card</p>
                  <p className="text-xs text-slate-500">
                    {!salesperson.has_pan_card ? "No PAN card uploaded" : canViewPanCard ? "Uploaded document preview" : "You do not have permission to view this document"}
                  </p>
                </div>
                {salesperson.has_pan_card && canViewPanCard && (
                  <Button variant="outline" size="sm" onClick={handleDownloadPanCard} disabled={downloadingPan} className="border-blue-200 text-slate-800 hover:bg-blue-50">
                    {downloadingPan ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4 text-blue-700" />}
                    Download
                  </Button>
                )}
              </div>
              {salesperson.has_pan_card && canViewPanCard && (
                <div className="flex min-h-28 items-center justify-center overflow-hidden rounded-md border border-blue-200/80 bg-white p-2">
                  {panLoading ? (
                    <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading PAN card...</div>
                  ) : panUrl ? (
                    <img src={panUrl} alt={`PAN card for ${salesperson.sp_unique_id}`} className="max-h-64 max-w-full rounded object-contain" />
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-slate-500"><ImageOff className="h-4 w-4" /> Preview unavailable</div>
                  )}
                </div>
              )}
            </div>
            <div className="rounded-lg border border-blue-200/80 bg-blue-50/20 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">E-Sign</p>
                  <p className="text-xs text-slate-500">
                    {!salesperson.has_e_sign ? "No e-sign uploaded" : canViewESign ? "Uploaded document preview" : "You do not have permission to view this document"}
                  </p>
                </div>
                {salesperson.has_e_sign && canViewESign && (
                  <Button variant="outline" size="sm" onClick={handleDownloadESign} disabled={downloadingESign} className="border-blue-200 text-slate-800 hover:bg-blue-50">
                    {downloadingESign ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4 text-blue-700" />}
                    Download
                  </Button>
                )}
              </div>
              {salesperson.has_e_sign && canViewESign && (
                <div className="flex min-h-28 items-center justify-center overflow-hidden rounded-md border border-blue-200/80 bg-white p-2">
                  {eSignLoading ? (
                    <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading e-sign...</div>
                  ) : eSignUrl ? (
                    <img src={eSignUrl} alt={`E-sign for ${salesperson.sp_unique_id}`} className="max-h-64 max-w-full rounded object-contain" />
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-slate-500"><ImageOff className="h-4 w-4" /> Preview unavailable</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Branch Mapping History</h3>
          {mappings.length ? (
            <>
              <div className="overflow-x-auto rounded-lg border border-blue-200/80">
                <Table>
                  <TableHeader>
                    <TableRow className="border-blue-100 bg-blue-50/70 hover:bg-blue-50/70">
                      <TableHead className="h-9 text-xs font-semibold text-blue-950">Branch Name</TableHead>
                      <TableHead className="h-9 text-xs font-semibold text-blue-950">Branch Code</TableHead>
                      <TableHead className="h-9 text-xs font-semibold text-blue-950">Effective From</TableHead>
                      <TableHead className="h-9 text-xs font-semibold text-blue-950">Effective To</TableHead>
                      <TableHead className="h-9 text-xs font-semibold text-blue-950">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedMappings.map((mapping) => (
                      <TableRow key={mapping.id} className="border-blue-100/70 hover:bg-blue-50/40">
                        <TableCell className="py-2 text-sm font-medium text-slate-900">{mapping.branch_name}</TableCell>
                        <TableCell className="py-2 text-sm text-slate-700">{mapping.branch_code || "-"}</TableCell>
                        <TableCell className="py-2 text-sm text-slate-700">{formatDate(mapping.effective_from)}</TableCell>
                        <TableCell className="py-2 text-sm text-slate-700">{mapping.effective_to ? formatDate(mapping.effective_to) : "Present"}</TableCell>
                        <TableCell className="py-2">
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
                    ))}
                  </TableBody>
                </Table>
              </div>
              {mappings.length > INITIAL_MAPPINGS_COUNT && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllMappings(!showAllMappings)}
                  className="h-8 text-xs text-blue-700 hover:bg-blue-50"
                >
                  {showAllMappings ? (
                    <>
                      Show Less <ChevronUp className="ml-1 h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      Show More ({mappings.length - INITIAL_MAPPINGS_COUNT} more) <ChevronDown className="ml-1 h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              )}
            </>
          ) : (
            <p className="rounded-lg border border-blue-200/80 p-3 text-sm text-slate-500">No branch mappings found.</p>
          )}
        </section>

        <section className="grid grid-cols-1 gap-3 border-t border-blue-100 pt-3 text-xs sm:grid-cols-2">
          <DetailItem label="Created At" value={formatDateTime(salesperson.created_at)} />
          <DetailItem label="Last Updated At" value={formatDateTime(salesperson.updated_at)} />
        </section>

        <div className="flex justify-end pt-1">
          <Button size="sm" onClick={onClose} className="bg-blue-700 text-white hover:bg-blue-800">Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
