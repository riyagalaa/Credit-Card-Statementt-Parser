import { CardIssuer } from "@shared/schema";
import { CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

interface IssuerLogosProps {
  activeIssuer?: string;
}

const issuers = [
  { id: CardIssuer.CHASE, name: "Chase", color: "text-blue-600" },
  { id: CardIssuer.AMEX, name: "American Express", color: "text-blue-700" },
  { id: CardIssuer.CITI, name: "Citi", color: "text-blue-500" },
  { id: CardIssuer.CAPITAL_ONE, name: "Capital One", color: "text-red-600" },
  { id: CardIssuer.DISCOVER, name: "Discover", color: "text-orange-500" },
];

export function IssuerLogos({ activeIssuer }: IssuerLogosProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-6">
      {issuers.map((issuer) => {
        const isActive = activeIssuer === issuer.id;
        return (
          <div
            key={issuer.id}
            className={cn(
              "flex flex-col items-center gap-2 transition-all duration-300",
              isActive ? "scale-110" : "opacity-40 grayscale hover:opacity-60"
            )}
            data-testid={`issuer-${issuer.id}`}
          >
            <div
              className={cn(
                "rounded-lg p-3 transition-colors",
                isActive ? "bg-primary/10" : "bg-muted/50"
              )}
            >
              <CreditCard
                className={cn(
                  "h-8 w-8 transition-colors",
                  isActive ? issuer.color : "text-muted-foreground"
                )}
              />
            </div>
            <span
              className={cn(
                "text-xs font-medium transition-colors",
                isActive ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {issuer.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
