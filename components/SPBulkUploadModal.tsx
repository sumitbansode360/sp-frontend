"use client";

import { useState } from "react";
import { salespersonsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Download, Upload, FileSpreadsheet, AlertCircle, CheckCircle2, FileText, X } from "lucide-react";

interface SPBulkUploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function SPBulkUploadModal({ onClose, onSuccess }: SPBulkUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ total_rows: number; created_count: number } | null>(null);
  const [errorWorkbookUrl, setErrorWorkbookUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.name.endsWith('.xlsx')) {
        setError('Only .xlsx files are supported');
        setSelectedFile(null);
        return;
      }
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be 5MB or less');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await salespersonsApi.downloadBulkTemplate();
      toast.success('Template downloaded successfully');
    } catch (error) {
      console.error('Error downloading template:', error);
      toast.error('Failed to download template');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await salespersonsApi.bulkUploadSalespersons(selectedFile);

      if (result.success && result.data) {
        // Success response
        setSuccess(result.data);
        toast.success(`Successfully imported ${result.data.created_count} sales persons`);
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 2000);
      } else if (result.errorBlob && result.errorFileName) {
        // Error workbook response - don't auto-close modal
        const url = window.URL.createObjectURL(result.errorBlob);
        setErrorWorkbookUrl(url);
        setError('Validation errors found. Please download the error report, correct the errors, and try again.');
        toast.error('Validation errors found. Please review the error report.');
      }
    } catch (error: any) {
      console.error('Error uploading file:', error);
      setError('Failed to upload file. Please try again.');
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setError(null);
    setSuccess(null);
    if (errorWorkbookUrl) {
      URL.revokeObjectURL(errorWorkbookUrl);
      setErrorWorkbookUrl(null);
    }
    onClose();
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  return (
    <Dialog open onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[550px] border-blue-200/80">
        <DialogHeader className="border-b border-blue-100 pb-4">
          <DialogTitle className="text-lg font-semibold text-slate-900">Bulk Upload Sales Persons</DialogTitle>
          <DialogDescription className="text-sm text-slate-600">
            Download the template, fill it with sales person data, and upload it to import multiple records at once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {!success ? (
            <>
              {/* Download Template Section */}
              <div className="rounded-lg border border-blue-200/80 bg-gradient-to-r from-blue-50/50 to-blue-100/30 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-md bg-blue-100 p-2.5">
                      <FileSpreadsheet className="h-5 w-5 text-blue-700" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Excel Template</p>
                      <p className="text-xs text-slate-600">Download the required template to get started</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="bg-blue-700 text-white shadow-sm hover:bg-blue-800"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>

              {/* File Upload Section */}
              <div className="space-y-2">
                <Label htmlFor="file-upload" className="text-sm font-medium text-slate-700">
                  Upload Filled Template <span className="text-red-500">*</span>
                </Label>
                <div className="mt-2">
                  <input
                    id="file-upload"
                    type="file"
                    accept=".xlsx"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                  />
                  {!selectedFile ? (
                    <div
                      onClick={() => !uploading && document.getElementById('file-upload')?.click()}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-blue-200/80 bg-blue-50/30 p-8 transition-colors hover:border-blue-300 hover:bg-blue-50/50 ${uploading ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                      <Upload className="mb-2 h-8 w-8 text-blue-400" />
                      <p className="text-sm font-medium text-slate-700">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        .xlsx files only (Max 5MB)
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between rounded-lg border border-blue-200/80 bg-white p-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-md bg-blue-100 p-2">
                          <FileText className="h-5 w-5 text-blue-700" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{selectedFile.name}</p>
                          <p className="text-xs text-slate-500">
                            {(selectedFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      {!uploading && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={handleRemoveFile}
                          className="h-8 w-8 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Error Message with Download Option */}
              {error && (
                <div className="rounded-lg border border-red-200/80 bg-red-50/50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-red-100 p-1.5">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-red-900">Validation Errors Found</p>
                      <p className="text-xs text-red-700 mt-1">
                        Some records have validation errors. Please review the error report, correct the issues, and upload again.
                      </p>
                      {errorWorkbookUrl && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-3 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = errorWorkbookUrl;
                            link.download = 'SP_Bulk_Upload_Errors.xlsx';
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                          }}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download Error Report
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Success Message */
            <div className="rounded-lg border border-green-200/80 bg-green-50/50 p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-base font-semibold text-green-900">Import Successful!</p>
                  <p className="text-sm text-green-700 mt-1">
                    {success.created_count} of {success.total_rows} sales persons imported successfully.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-blue-100 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={uploading}
            className="border-blue-200 text-slate-700 hover:bg-blue-50"
          >
            {success ? 'Close' : 'Cancel'}
          </Button>
          {!success && (
            <Button
              type="button"
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="bg-blue-700 text-white shadow-sm hover:bg-blue-800"
            >
              {uploading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
