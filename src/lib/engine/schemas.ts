import { z } from "zod";

export const presentationSchema = z.enum([
  "dangerous",
  "review",
  "no_known_risk_detected",
  "unknown",
]);

const findingSchema = z
  .object({
    id: z.string(),
    ruleVersion: z.string().optional(),
    severity: z.string(),
    category: z.string(),
    title: z.string(),
    description: z.string(),
    remediation: z.string().optional(),
    evidence: z
      .array(
        z
          .object({
            id: z.string().optional(),
            summary: z.string().optional(),
            confidence: z.string().optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

const coverageSchema = z
  .object({
    analyzer: z.string(),
    analyzerVersion: z.string().optional(),
    status: z.string(),
    reasonCode: z.string().nullable().optional(),
    detail: z.string().nullable().optional(),
  })
  .passthrough();

const resultSchema = z
  .object({
    requestId: z.string(),
    analyzedAt: z.string(),
    assessment: z.string(),
    severity: z.string().nullable().optional(),
    findings: z.array(findingSchema).default([]),
    coverage: z.array(coverageSchema).default([]),
    limitations: z.array(z.string()).default([]),
    action: z.record(z.string(), z.unknown()).nullable().optional(),
    signature: z.record(z.string(), z.unknown()).nullable().optional(),
    simulation: z.record(z.string(), z.unknown()).nullable().optional(),
    reputation: z.record(z.string(), z.unknown()).nullable().optional(),
    request: z.record(z.string(), z.unknown()).nullable().optional(),
    state: z.record(z.string(), z.unknown()).nullable().optional(),
    versions: z.record(z.string(), z.unknown()).nullable().optional(),
  })
  .passthrough();

export const scanEnvelopeSchema = z.object({
  result: resultSchema,
  presentation: presentationSchema,
  warnings: z.array(z.record(z.string(), z.unknown()).or(z.object({}).passthrough())).default([]),
});

export const healthSchema = z.object({
  status: z.literal("ok"),
  apiVersion: z.string(),
  contractVersion: z.string(),
  uptimeSeconds: z.number().nonnegative(),
});

export const versionsSchema = z.object({
  apiVersion: z.string(),
  contractVersion: z.string(),
  core: z.string(),
  schema: z.string(),
  ruleset: z.string(),
  decoder: z.string(),
  signature: z.string(),
  productVersion: z.string(),
});

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z
      .array(
        z.object({
          path: z.string(),
          reason: z.string(),
        }),
      )
      .default([]),
    requestId: z.string(),
  }),
});
