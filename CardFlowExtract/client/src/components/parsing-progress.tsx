import { Loader2, FileSearch } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function ParsingProgress() {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="p-8">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="rounded-full bg-primary/10 p-6">
              <FileSearch className="h-12 w-12 text-primary" />
            </div>
            <Loader2 className="absolute -right-1 -bottom-1 h-8 w-8 text-primary animate-spin" />
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold">Parsing Statement</h3>
            <p className="text-sm text-muted-foreground">
              Extracting data from your credit card statement...
            </p>
          </div>

          <div className="w-full max-w-xs">
            <div className="h-1 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary animate-pulse" style={{ width: "60%" }} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
