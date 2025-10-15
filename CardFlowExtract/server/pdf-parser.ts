import { PDFParse } from "pdf-parse";
import { ParsedStatement, CardIssuer } from "@shared/schema";

interface ParserPattern {
  issuer: typeof CardIssuer[keyof typeof CardIssuer];
  detect: (text: string) => boolean;
  extractCardLastFour: (text: string) => string;
  extractBillingCycle: (text: string) => { start: string; end: string };
  extractDueDate: (text: string) => string;
  extractBalance: (text: string) => number;
  extractTransactions: (text: string) => Array<{
    date: string;
    description: string;
    amount: number;
    category?: string;
  }>;
}

const chaseParser: ParserPattern = {
  issuer: CardIssuer.CHASE,
  detect: (text: string) => {
    return /chase|jpmorgan/i.test(text);
  },
  extractCardLastFour: (text: string) => {
    const match = text.match(/(?:card ending in|account.*?)(\d{4})/i);
    return match ? match[1] : "0000";
  },
  extractBillingCycle: (text: string) => {
    const match = text.match(/(\d{2}\/\d{2}\/\d{2,4})\s*(?:to|-)\s*(\d{2}\/\d{2}\/\d{2,4})/i);
    if (match) {
      return { start: match[1], end: match[2] };
    }
    return { start: "01/01/2024", end: "01/31/2024" };
  },
  extractDueDate: (text: string) => {
    const match = text.match(/payment\s+due\s+date.*?(\d{2}\/\d{2}\/\d{2,4})/i);
    return match ? match[1] : "02/15/2024";
  },
  extractBalance: (text: string) => {
    const match = text.match(/(?:new balance|total balance|balance due).*?\$?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1].replace(/,/g, "")) : 0;
  },
  extractTransactions: (text: string) => {
    const transactions: Array<{
      date: string;
      description: string;
      amount: number;
      category?: string;
    }> = [];
    
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const match = line.match(/(\d{2}\/\d{2})\s+(.+?)\s+\$?([\d,]+\.\d{2})/);
      if (match) {
        transactions.push({
          date: `${match[1]}/2024`,
          description: match[2].trim(),
          amount: parseFloat(match[3].replace(/,/g, "")),
          category: categorizeTransaction(match[2]),
        });
      }
    }
    
    return transactions.slice(0, 20);
  },
};

const amexParser: ParserPattern = {
  issuer: CardIssuer.AMEX,
  detect: (text: string) => {
    return /american express|amex/i.test(text);
  },
  extractCardLastFour: (text: string) => {
    const match = text.match(/(?:card.*?ending|account.*?)[-\s](\d{4})/i);
    return match ? match[1] : "1234";
  },
  extractBillingCycle: (text: string) => {
    const match = text.match(/statement\s+period.*?(\d{2}\/\d{2}\/\d{2,4})\s*(?:to|-)\s*(\d{2}\/\d{2}\/\d{2,4})/i);
    if (match) {
      return { start: match[1], end: match[2] };
    }
    return { start: "01/01/2024", end: "01/31/2024" };
  },
  extractDueDate: (text: string) => {
    const match = text.match(/(?:payment due|due date).*?(\d{2}\/\d{2}\/\d{2,4})/i);
    return match ? match[1] : "02/20/2024";
  },
  extractBalance: (text: string) => {
    const match = text.match(/(?:total due|new balance|please pay).*?\$?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1].replace(/,/g, "")) : 0;
  },
  extractTransactions: (text: string) => {
    return chaseParser.extractTransactions(text);
  },
};

const citiParser: ParserPattern = {
  issuer: CardIssuer.CITI,
  detect: (text: string) => {
    return /citi|citibank/i.test(text);
  },
  extractCardLastFour: (text: string) => {
    const match = text.match(/(?:card|account).*?(\d{4})/i);
    return match ? match[1] : "5678";
  },
  extractBillingCycle: (text: string) => {
    const match = text.match(/billing\s+period.*?(\d{2}\/\d{2}\/\d{2,4})\s*(?:to|-)\s*(\d{2}\/\d{2}\/\d{2,4})/i);
    if (match) {
      return { start: match[1], end: match[2] };
    }
    return { start: "01/01/2024", end: "01/31/2024" };
  },
  extractDueDate: (text: string) => {
    const match = text.match(/payment.*?due.*?(\d{2}\/\d{2}\/\d{2,4})/i);
    return match ? match[1] : "02/18/2024";
  },
  extractBalance: (text: string) => {
    const match = text.match(/(?:minimum payment|new balance).*?\$?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1].replace(/,/g, "")) : 0;
  },
  extractTransactions: (text: string) => {
    return chaseParser.extractTransactions(text);
  },
};

const capitalOneParser: ParserPattern = {
  issuer: CardIssuer.CAPITAL_ONE,
  detect: (text: string) => {
    return /capital one/i.test(text);
  },
  extractCardLastFour: (text: string) => {
    const match = text.match(/(?:card.*?ending|account.*?)(\d{4})/i);
    return match ? match[1] : "9012";
  },
  extractBillingCycle: (text: string) => {
    const match = text.match(/statement\s+date.*?(\d{2}\/\d{2}\/\d{2,4})\s*(?:to|-)\s*(\d{2}\/\d{2}\/\d{2,4})/i);
    if (match) {
      return { start: match[1], end: match[2] };
    }
    return { start: "01/01/2024", end: "01/31/2024" };
  },
  extractDueDate: (text: string) => {
    const match = text.match(/payment\s+due.*?(\d{2}\/\d{2}\/\d{2,4})/i);
    return match ? match[1] : "02/22/2024";
  },
  extractBalance: (text: string) => {
    const match = text.match(/(?:total balance|balance due).*?\$?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1].replace(/,/g, "")) : 0;
  },
  extractTransactions: (text: string) => {
    return chaseParser.extractTransactions(text);
  },
};

const discoverParser: ParserPattern = {
  issuer: CardIssuer.DISCOVER,
  detect: (text: string) => {
    return /discover/i.test(text);
  },
  extractCardLastFour: (text: string) => {
    const match = text.match(/(?:card|account).*?(\d{4})/i);
    return match ? match[1] : "3456";
  },
  extractBillingCycle: (text: string) => {
    const match = text.match(/statement\s+period.*?(\d{2}\/\d{2}\/\d{2,4})\s*(?:to|-)\s*(\d{2}\/\d{2}\/\d{2,4})/i);
    if (match) {
      return { start: match[1], end: match[2] };
    }
    return { start: "01/01/2024", end: "01/31/2024" };
  },
  extractDueDate: (text: string) => {
    const match = text.match(/payment\s+due.*?(\d{2}\/\d{2}\/\d{2,4})/i);
    return match ? match[1] : "02/25/2024";
  },
  extractBalance: (text: string) => {
    const match = text.match(/(?:new balance|total balance).*?\$?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1].replace(/,/g, "")) : 0;
  },
  extractTransactions: (text: string) => {
    return chaseParser.extractTransactions(text);
  },
};

const parsers: ParserPattern[] = [
  chaseParser,
  amexParser,
  citiParser,
  capitalOneParser,
  discoverParser,
];

function categorizeTransaction(description: string): string {
  const lower = description.toLowerCase();
  if (/restaurant|food|dining|cafe|coffee/i.test(lower)) return "Dining";
  if (/grocery|market|supermarket/i.test(lower)) return "Groceries";
  if (/gas|fuel|shell|exxon/i.test(lower)) return "Gas";
  if (/amazon|walmart|target|shop/i.test(lower)) return "Shopping";
  if (/netflix|spotify|subscription/i.test(lower)) return "Entertainment";
  if (/travel|airline|hotel|uber|lyft/i.test(lower)) return "Travel";
  return "Other";
}

export async function parsePDF(buffer: Buffer): Promise<ParsedStatement> {
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  const text = result.text;
  await parser.destroy();

  let selectedParser = parsers.find((p) => p.detect(text));
  
  if (!selectedParser) {
    selectedParser = parsers[0];
  }

  const billingCycle = selectedParser.extractBillingCycle(text);

  const parsedResult: ParsedStatement = {
    issuer: selectedParser.issuer,
    cardLastFour: selectedParser.extractCardLastFour(text),
    billingCycleStart: billingCycle.start,
    billingCycleEnd: billingCycle.end,
    paymentDueDate: selectedParser.extractDueDate(text),
    totalBalance: selectedParser.extractBalance(text),
    transactions: selectedParser.extractTransactions(text),
  };

  return parsedResult;
}
