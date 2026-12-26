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
import { Download, Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";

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
        // Error workbook response
        const url = window.URL.createObjectURL(result.errorBlob);
        setErrorWorkbookUrl(url);

        // Trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = result.errorFileName;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setError('Validation errors found. Error workbook downloaded. Please correct the errors and try again.');
        toast.error('Validation errors found. Error workbook downloaded.');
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

  return (
    <Dialog open onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Bulk Upload Sales Persons</DialogTitle>
          <DialogDescription>
            Download the template, fill it with sales person data, and upload it to import multiple records at once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!success ? (
            <>
              {/* Download Template Section */}
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Excel Template</p>
                    <p className="text-xs text-muted-foreground">Download the required template</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              </div>

              {/* File Upload Section */}
              <div>
                <Label htmlFor="file-upload">Upload Filled Template *</Label>
                <div className="mt-2">
                  <input
                    id="file-upload"
                    type="file"
                    accept=".xlsx"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => document.getElementById('file-upload')?.click()}
                    disabled={uploading}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {selectedFile ? selectedFile.name : 'Select File (.xlsx)'}
                  </Button>
                  {selectedFile && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {(selectedFile.size / 1024).toFixed(1)} KB • Max 5MB
                    </p>
                  )}
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}
            </>
          ) : (
            /* Success Message */
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-900">Import Successful!</p>
                <p className="text-xs text-green-700">
                  {success.created_count} of {success.total_rows} sales persons imported successfully.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={uploading}
          >
            {success ? 'Close' : 'Cancel'}
          </Button>
          {!success && (
            <Button
              type="button"
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
