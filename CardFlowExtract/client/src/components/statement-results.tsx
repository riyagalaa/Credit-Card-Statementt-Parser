import { ParsedStatement } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CreditCard,
  Calendar,
  DollarSign,
  Download,
  FileJson,
  FileSpreadsheet,
} from "lucide-react";
import { format } from "date-fns";

interface StatementResultsProps {
  data: ParsedStatement;
  onDownload: (format: "json" | "csv") => void;
}

export function StatementResults({ data, onDownload }: StatementResultsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return dateString;
    }
  };

  const getIssuerName = (issuer: string) => {
    const names: Record<string, string> = {
      chase: "Chase",
      amex: "American Express",
      citi: "Citi",
      capital_one: "Capital One",
      discover: "Discover",
    };
    return names[issuer] || issuer;
  };

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Statement Parsed Successfully</h2>
          <p className="text-muted-foreground">
            Here's the extracted data from your statement
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onDownload("json")}
            data-testid="button-download-json"
          >
            <FileJson className="mr-2 h-4 w-4" />
            JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => onDownload("csv")}
            data-testid="button-download-csv"
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Card Details</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Issuer</p>
              <Badge variant="secondary" data-testid="text-issuer">
                {getIssuerName(data.issuer)}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Card Number</p>
              <p className="font-mono text-lg" data-testid="text-card-number">
                **** {data.cardLastFour}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Billing Cycle</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Cycle Period</p>
              <p className="text-sm" data-testid="text-billing-cycle">
                {formatDate(data.billingCycleStart)} -{" "}
                {formatDate(data.billingCycleEnd)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Payment Due</p>
              <p className="text-sm font-semibold" data-testid="text-due-date">
                {formatDate(data.paymentDueDate)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p
              className="text-3xl font-bold font-mono"
              data-testid="text-balance"
            >
              {formatCurrency(data.totalBalance)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Amount due on {formatDate(data.paymentDueDate)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Transactions
            <Badge variant="secondary" data-testid="text-transaction-count">
              {data.transactions.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50 sticky top-0">
                  <tr>
                    <th className="text-left p-4 text-sm font-medium">Date</th>
                    <th className="text-left p-4 text-sm font-medium">
                      Description
                    </th>
                    <th className="text-left p-4 text-sm font-medium">
                      Category
                    </th>
                    <th className="text-right p-4 text-sm font-medium">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.transactions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    data.transactions.map((transaction, index) => (
                      <tr
                        key={index}
                        className="hover-elevate"
                        data-testid={`row-transaction-${index}`}
                      >
                        <td className="p-4 text-sm">
                          {formatDate(transaction.date)}
                        </td>
                        <td className="p-4 text-sm">
                          {transaction.description}
                        </td>
                        <td className="p-4 text-sm">
                          {transaction.category && (
                            <Badge variant="outline">
                              {transaction.category}
                            </Badge>
                          )}
                        </td>
                        <td className="p-4 text-sm font-mono text-right">
                          {formatCurrency(transaction.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
