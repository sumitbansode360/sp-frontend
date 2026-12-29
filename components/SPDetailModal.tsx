"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SalesPerson } from "@/types/salesperson";
import { salespersonsApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Download, ExternalLink, ImageOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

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
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-medium text-foreground">{value === null || value === undefined || value === "" ? "-" : value}</p>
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
  const getStatusBadgeVariant = (status: string) => {
    if (status === "Active") return "default";
    if (status === "Exited") return "destructive";
    return "secondary";
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-4xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-lg">Sales Person Details</DialogTitle>
          <p className="text-xs text-muted-foreground">{salesperson.sp_unique_id}</p>
        </DialogHeader>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Personal & Contact Information</h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="SP Unique ID" value={salesperson.sp_unique_id} />
            <DetailItem label="First Name" value={salesperson.first_name} />
            <DetailItem label="Middle Name" value={salesperson.middle_name} />
            <DetailItem label="Last Name" value={salesperson.last_name} />
            <DetailItem label="Mobile Number" value={salesperson.mobile_number} />
            <DetailItem label="Email ID" value={salesperson.email_id} />
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Employment & Certification</h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Training ID" value={salesperson.training_id} />
            <DetailItem label="Working Branch" value={salesperson.current_working_branch} />
            <DetailItem label="Working Branch Code" value={salesperson.current_working_branch_code} />
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Status</p>
              <Badge variant={getStatusBadgeVariant(salesperson.status)}>{salesperson.status}</Badge>
            </div>
            <DetailItem label="IRDAI URN" value={salesperson.irdai_urn} />
            <DetailItem label="Effective Date" value={formatDate(salesperson.effective_date)} />
            <DetailItem label="Certificate Expiry Date" value={formatDate(salesperson.certificate_expiry_date)} />
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Identity Information</h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border p-3 sm:grid-cols-2">
            <DetailItem label="PAN Number" value={salesperson.pan_number} />
            <DetailItem label="Aadhaar Number" value={salesperson.aadhaar_number} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border bg-muted/20 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">PAN Card</p>
                  <p className="text-xs text-muted-foreground">
                    {!salesperson.has_pan_card ? "No PAN card uploaded" : canViewPanCard ? "Uploaded document preview" : "You do not have permission to view this document"}
                  </p>
                </div>
                {salesperson.has_pan_card && canViewPanCard && (
                  <Button variant="outline" size="sm" onClick={handleDownloadPanCard} disabled={downloadingPan}>
                    {downloadingPan ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Download
                  </Button>
                )}
              </div>
              {salesperson.has_pan_card && canViewPanCard && (
                <div className="flex min-h-28 items-center justify-center overflow-hidden rounded-md border bg-background p-2">
                  {panLoading ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading PAN card...</div>
                  ) : panUrl ? (
                    <img src={panUrl} alt={`PAN card for ${salesperson.sp_unique_id}`} className="max-h-64 max-w-full rounded object-contain" />
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><ImageOff className="h-4 w-4" /> Preview unavailable</div>
                  )}
                </div>
              )}
            </div>
            <div className="rounded-lg border bg-muted/20 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">E-Sign</p>
                  <p className="text-xs text-muted-foreground">
                    {!salesperson.has_e_sign ? "No e-sign uploaded" : canViewESign ? "Uploaded document preview" : "You do not have permission to view this document"}
                  </p>
                </div>
                {salesperson.has_e_sign && canViewESign && (
                  <Button variant="outline" size="sm" onClick={handleDownloadESign} disabled={downloadingESign}>
                    {downloadingESign ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Download
                  </Button>
                )}
              </div>
              {salesperson.has_e_sign && canViewESign && (
                <div className="flex min-h-28 items-center justify-center overflow-hidden rounded-md border bg-background p-2">
                  {eSignLoading ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading e-sign...</div>
                  ) : eSignUrl ? (
                    <img src={eSignUrl} alt={`E-sign for ${salesperson.sp_unique_id}`} className="max-h-64 max-w-full rounded object-contain" />
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><ImageOff className="h-4 w-4" /> Preview unavailable</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">Branch Mapping History</h3>
            <Link href={`/salespersons/${salesperson.id}/mappings`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                View All <ExternalLink className="ml-2 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {mappings.length ? (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-9">Branch Name</TableHead>
                    <TableHead className="h-9">Branch Code</TableHead>
                    <TableHead className="h-9">Effective From</TableHead>
                    <TableHead className="h-9">Effective To</TableHead>
                    <TableHead className="h-9">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mappings.slice(0, 3).map((mapping) => (
                    <TableRow key={mapping.id}>
                      <TableCell className="py-2 text-sm font-medium">{mapping.branch_name}</TableCell>
                      <TableCell className="py-2 text-sm">{mapping.branch_code || "-"}</TableCell>
                      <TableCell className="py-2 text-sm">{formatDate(mapping.effective_from)}</TableCell>
                      <TableCell className="py-2 text-sm">{mapping.effective_to ? formatDate(mapping.effective_to) : "Present"}</TableCell>
                      <TableCell className="py-2"><Badge variant={mapping.status === "Active" ? "default" : "secondary"}>{mapping.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="rounded-lg border p-3 text-sm text-muted-foreground">No branch mappings found.</p>
          )}
          {mappings.length > 3 && <p className="text-xs text-muted-foreground">Showing 3 of {mappings.length} mappings. Select View All to see the complete history.</p>}
        </section>

        <section className="grid grid-cols-1 gap-3 border-t pt-3 text-xs sm:grid-cols-2">
          <DetailItem label="Created At" value={formatDateTime(salesperson.created_at)} />
          <DetailItem label="Last Updated At" value={formatDateTime(salesperson.updated_at)} />
        </section>

        <div className="flex justify-end pt-1">
          <Button size="sm" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
