import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ParsedStatement, ParseResponse } from "@shared/schema";
import { UploadZone } from "@/components/upload-zone";
import { IssuerLogos } from "@/components/issuer-logos";
import { ParsingProgress } from "@/components/parsing-progress";
import { StatementResults } from "@/components/statement-results";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Shield } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [parsedData, setParsedData] = useState<ParsedStatement | null>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("statement", file);

      const response = await fetch("/api/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to parse statement");
      }

      return response.json() as Promise<ParseResponse>;
    },
    onSuccess: (data) => {
      if (data.success && data.data) {
        setParsedData(data.data);
        toast({
          title: "Success",
          description: "Statement parsed successfully",
        });
      } else {
        throw new Error(data.error || "Failed to parse statement");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to parse statement",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    uploadMutation.mutate(file);
  };

  const handleDownload = (format: "json" | "csv") => {
    if (!parsedData) return;

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === "json") {
      content = JSON.stringify(parsedData, null, 2);
      filename = "statement-data.json";
      mimeType = "application/json";
    } else {
      const headers = ["Date", "Description", "Category", "Amount"];
      const rows = parsedData.transactions.map((t) => [
        t.date,
        t.description,
        t.category || "",
        t.amount.toString(),
      ]);
      content = [
        headers.join(","),
        ...rows.map((row) =>
          row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")
        ),
      ].join("\n");
      filename = "statement-data.csv";
      mimeType = "text/csv";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setParsedData(null);
    uploadMutation.reset();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Statement Parser</h1>
                <p className="text-xs text-muted-foreground">
                  Secure PDF extraction
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!parsedData && !uploadMutation.isPending && (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl sm:text-4xl font-bold">
                Parse Credit Card Statements
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Extract key data from PDF statements across 5 major credit card
                issuers. Get card details, billing cycles, balances, and
                transaction history instantly.
              </p>
            </div>

            <IssuerLogos />

            <div className="max-w-2xl mx-auto">
              <UploadZone
                onFileSelect={handleFileSelect}
                isProcessing={uploadMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-center gap-6 pt-8">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                <span>Secure processing</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="text-sm text-muted-foreground">
                5 supported issuers
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="text-sm text-muted-foreground">
                Instant extraction
              </div>
            </div>
          </div>
        )}

        {uploadMutation.isPending && <ParsingProgress />}

        {parsedData && (
          <div className="space-y-6">
            <Button
              variant="ghost"
              onClick={handleReset}
              data-testid="button-reset"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Upload Another Statement
            </Button>
            <StatementResults data={parsedData} onDownload={handleDownload} />
          </div>
        )}
      </main>
    </div>
  );
}
