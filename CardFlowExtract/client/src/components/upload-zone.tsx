import { useCallback, useState } from "react";
import { FileUp, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing?: boolean;
}

export function UploadZone({ onFileSelect, isProcessing }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const pdfFile = files.find((file) => file.type === "application/pdf");

      if (pdfFile) {
        onFileSelect(pdfFile);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type === "application/pdf") {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-col items-center justify-center min-h-64 rounded-xl border-2 border-dashed transition-all",
        isDragging
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-border hover:border-primary/50",
        isProcessing && "pointer-events-none opacity-60"
      )}
      data-testid="upload-zone"
    >
      <div className="flex flex-col items-center gap-4 p-8">
        <div className="relative">
          <div className="rounded-full bg-primary/10 p-6">
            <FileUp className="h-12 w-12 text-primary" />
          </div>
          {isDragging && (
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
          )}
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold">
            {isDragging
              ? "Drop your PDF here"
              : "Upload Credit Card Statement"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Drag and drop your PDF statement here, or click to browse files
          </p>
        </div>

        <input
          type="file"
          id="file-upload"
          accept="application/pdf"
          onChange={handleFileInput}
          className="hidden"
          disabled={isProcessing}
          data-testid="input-file"
        />

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            size="lg"
            onClick={() => document.getElementById("file-upload")?.click()}
            disabled={isProcessing}
            data-testid="button-browse"
          >
            <Upload className="mr-2 h-4 w-4" />
            Browse Files
          </Button>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-muted/50">
          <span className="text-xs font-mono text-muted-foreground">
            Supported format: PDF
          </span>
        </div>
      </div>
    </div>
  );
}
