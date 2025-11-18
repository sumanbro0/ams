"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Upload,
  X,
  FileText,
  File,
  Download,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ReceiptAttachmentFieldProps {
  onFileChange: (file: File | null) => void;
  existingReceiptUrl?: string;
  label?: string;
  description?: string;
}

export function ReceiptAttachmentField({
  onFileChange,
  existingReceiptUrl,
  label = "Receipt / Attachment",
  description = "Accepted formats: PDF, PNG, JPG, or GIF (max 10MB).",
}: ReceiptAttachmentFieldProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>("");
  const [currentReceiptUrl, setCurrentReceiptUrl] = useState<
    string | undefined
  >(existingReceiptUrl);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    setCurrentReceiptUrl(existingReceiptUrl);
    if (!existingReceiptUrl) {
      setUploadedFile(null);
      setFilePreview("");
    }
  }, [existingReceiptUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setCurrentReceiptUrl(undefined); // Clear existing receipt when a new file is uploaded
      onFileChange(file);

      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview("");
      }
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFilePreview("");
    setCurrentReceiptUrl(undefined);
    onFileChange(null);
  };

  const getFileExtension = useCallback((fileName: string) => {
    return fileName.split(".").pop()?.toLowerCase();
  }, []);

  const isImageFile = useCallback(
    (fileName: string) => {
      const extension = getFileExtension(fileName);
      return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(
        extension || ""
      );
    },
    [getFileExtension]
  );

  const renderFilePreview = useCallback(() => {
    const fileName = uploadedFile?.name || currentReceiptUrl;
    if (!fileName) return null;

    const isCurrentFileImage = isImageFile(fileName);
    const previewSrc = uploadedFile ? filePreview : currentReceiptUrl;

    if (isCurrentFileImage && previewSrc) {
      return (
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded border bg-background">
          <img
            src={previewSrc}
            alt="Preview"
            className="h-full w-full object-cover"
          />
        </div>
      );
    }

    return (
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded border bg-background">
        {getFileIcon(fileName)}
      </div>
    );
  }, [uploadedFile, currentReceiptUrl, filePreview, isImageFile]);

  const getFileIcon = useCallback(
    (fileName: string) => {
      const extension = getFileExtension(fileName);
      if (isImageFile(fileName)) {
        return <File className="h-5 w-5" />;
      }
      if (extension === "pdf") {
        return <FileText className="h-5 w-5" />;
      }
      return <File className="h-5 w-5" />;
    },
    [getFileExtension, isImageFile]
  );

  const handleDownload = () => {
    if (currentReceiptUrl) {
      window.open(currentReceiptUrl, "_blank");
    } else if (uploadedFile) {
      const url = URL.createObjectURL(uploadedFile);
      window.open(url, "_blank");
      URL.revokeObjectURL(url);
    }
  };

  const handlePreviewClick = () => {
    if (uploadedFile || currentReceiptUrl) {
      setIsPreviewOpen(true);
    }
  };

  const renderFullPreviewContent = () => {
    const fileName = uploadedFile?.name || currentReceiptUrl;
    if (!fileName) return null;

    const isCurrentFileImage = isImageFile(fileName);
    const previewSrc = uploadedFile ? filePreview : currentReceiptUrl;

    if (isCurrentFileImage && previewSrc) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewSrc}
          alt="Receipt Preview"
          className="max-h-[70vh] w-full object-contain"
        />
      );
    } else {
      return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border bg-muted/30 p-8 text-muted-foreground">
          <FileText className="h-12 w-12" />
          <p className="text-center">
            This file type cannot be previewed directly.
          </p>
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download File
          </Button>
        </div>
      );
    }
  };

  const hasFile = uploadedFile || currentReceiptUrl;

  return (
    <Field>
      <FieldLabel htmlFor="receipt_file">{label}</FieldLabel>
      <FieldDescription>{description}</FieldDescription>
      <FieldContent>
        <div className="space-y-3">
          {!hasFile ? (
            <div className="rounded-lg border-2 border-dashed p-6 transition-colors hover:border-primary/50">
              <label
                htmlFor="receipt_file"
                className="flex cursor-pointer flex-col items-center justify-center space-y-2"
              >
                <div className="rounded-full bg-muted p-3">
                  <Upload className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium">
                    Click to upload or drag and drop
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    PDF, PNG, JPG, or GIF (max 10MB)
                  </p>
                </div>
                <input
                  id="receipt_file"
                  type="file"
                  className="hidden"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          ) : (
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-start gap-3">
                {renderFilePreview()}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {uploadedFile?.name || currentReceiptUrl?.split("/").pop()}
                  </p>
                  {uploadedFile && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {(uploadedFile.size / 1024).toFixed(2)} KB
                    </p>
                  )}
                  <div className="mt-2 flex gap-2">
                    {isImageFile(
                      uploadedFile?.name || currentReceiptUrl || ""
                    ) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handlePreviewClick}
                      >
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Preview
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleDownload}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={handleRemoveFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </FieldContent>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Receipt Preview</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">{renderFullPreviewContent()}</div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Field>
  );
}
