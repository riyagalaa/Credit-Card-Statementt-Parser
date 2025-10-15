import { z } from "zod";

// Credit Card Issuers
export const CardIssuer = {
  CHASE: "chase",
  AMEX: "amex",
  CITI: "citi",
  CAPITAL_ONE: "capital_one",
  DISCOVER: "discover",
} as const;

export type CardIssuerType = typeof CardIssuer[keyof typeof CardIssuer];

// Transaction schema
export const transactionSchema = z.object({
  date: z.string(),
  description: z.string(),
  amount: z.number(),
  category: z.string().optional(),
});

export type Transaction = z.infer<typeof transactionSchema>;

// Parsed statement data schema
export const parsedStatementSchema = z.object({
  issuer: z.enum([CardIssuer.CHASE, CardIssuer.AMEX, CardIssuer.CITI, CardIssuer.CAPITAL_ONE, CardIssuer.DISCOVER]),
  cardLastFour: z.string(),
  billingCycleStart: z.string(),
  billingCycleEnd: z.string(),
  paymentDueDate: z.string(),
  totalBalance: z.number(),
  transactions: z.array(transactionSchema),
});

export type ParsedStatement = z.infer<typeof parsedStatementSchema>;

// API response schema
export const parseResponseSchema = z.object({
  success: z.boolean(),
  data: parsedStatementSchema.optional(),
  error: z.string().optional(),
});

export type ParseResponse = z.infer<typeof parseResponseSchema>;
