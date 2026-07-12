import OpenAI from "openai";
import { z } from "zod";
import { config } from "../config";
import {
  CrmRecord,
  CRM_STATUSES,
  DATA_SOURCES,
  CsvRow,
  ImportResult,
  SkippedRecord,
} from "../types/crm";
import { buildUserPrompt, SYSTEM_PROMPT } from "./aiPrompt";
import { hasContactInfo, normalizeCountryCode, parsePhoneNumber } from "../utils/phone";

const AiRecordSchema = z.object({
  rowIndex: z.number(),
  skipped: z.boolean().optional().default(false),
  skipReason: z.string().optional().default(""),
  created_at: z.string().optional().default(""),
  name: z.string().optional().default(""),
  email: z.string().optional().default(""),
  country_code: z.string().optional().default(""),
  mobile_without_country_code: z.string().optional().default(""),
  company: z.string().optional().default(""),
  city: z.string().optional().default(""),
  state: z.string().optional().default(""),
  country: z.string().optional().default(""),
  lead_owner: z.string().optional().default(""),
  crm_status: z.string().optional().default(""),
  crm_note: z.string().optional().default(""),
  data_source: z.string().optional().default(""),
  possession_time: z.string().optional().default(""),
  description: z.string().optional().default(""),
});

const AiResponseSchema = z.object({
  records: z.array(AiRecordSchema),
});

type AiRecord = z.infer<typeof AiRecordSchema>;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeStatus(status: string): CrmRecord["crm_status"] {
  const upper = status.trim().toUpperCase();
  if ((CRM_STATUSES as readonly string[]).includes(upper)) {
    return upper as CrmRecord["crm_status"];
  }
  return "";
}

function normalizeDataSource(source: string): CrmRecord["data_source"] {
  const lower = source.trim().toLowerCase().replace(/\s+/g, "_");
  if ((DATA_SOURCES as readonly string[]).includes(lower)) {
    return lower as CrmRecord["data_source"];
  }
  return "";
}

function toCrmRecord(record: AiRecord): CrmRecord {
  return {
    created_at: record.created_at || "",
    name: record.name || "",
    email: record.email || "",
    country_code: normalizeCountryCode(record.country_code),
    mobile_without_country_code: record.mobile_without_country_code.replace(/\D/g, "") || "",
    company: record.company || "",
    city: record.city || "",
    state: record.state || "",
    country: record.country || "",
    lead_owner: record.lead_owner || "",
    crm_status: normalizeStatus(record.crm_status),
    crm_note: record.crm_note || "",
    data_source: normalizeDataSource(record.data_source),
    possession_time: record.possession_time || "",
    description: record.description || "",
  };
}

function ruleBasedFallback(
  row: CsvRow,
  rowIndex: number
): { record: CrmRecord | null; skipped: SkippedRecord | null } {
  const lowerKeys = Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k.toLowerCase().replace(/[\s_-]+/g, ""), v])
  );

  const findValue = (...patterns: string[]): string => {
    for (const pattern of patterns) {
      const key = Object.keys(lowerKeys).find((k) => k.includes(pattern));
      if (key && lowerKeys[key]) return lowerKeys[key];
    }
    return "";
  };

  const email = findValue("email", "mail");
  const rawMobile = findValue("mobile", "phone", "contact", "whatsapp");
  const countryCodeHint = findValue("countrycode", "dialcode");
  const parsed = parsePhoneNumber(rawMobile, countryCodeHint);

  const record: CrmRecord = {
    created_at: findValue("created", "date", "timestamp") || "",
    name: findValue("name", "fullname", "leadname", "contactname") || "",
    email,
    country_code: normalizeCountryCode(parsed.countryCode || "91"),
    mobile_without_country_code: parsed.mobile,
    company: findValue("company", "organization", "business") || "",
    city: findValue("city", "location") || "",
    state: findValue("state", "province") || "",
    country: findValue("country", "nation") || "",
    lead_owner: findValue("owner", "assigned", "agent") || "",
    crm_status: "",
    crm_note: findValue("note", "remark", "comment", "description") || "",
    data_source: "",
    possession_time: findValue("possession") || "",
    description: findValue("desc") || "",
  };

  if (!hasContactInfo(record.email, record.mobile_without_country_code)) {
    return {
      record: null,
      skipped: {
        rowIndex,
        reason: "Record has neither email nor mobile number",
        originalData: row,
      },
    };
  }

  return { record, skipped: null };
}

export class AiExtractor {
  private client: OpenAI;

  constructor() {
    if (!config.openaiApiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }
    this.client = new OpenAI({ apiKey: config.openaiApiKey });
  }

  private async processBatch(
    headers: string[],
    rows: CsvRow[],
    startIndex: number,
    attempt = 1
  ): Promise<AiRecord[]> {
    try {
      const response = await this.client.chat.completions.create({
        model: config.openaiModel,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(headers, rows, startIndex) },
        ],
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("Empty response from AI model");
      }

      const parsed = JSON.parse(content);
      const validated = AiResponseSchema.parse(parsed);
      return validated.records;
    } catch (error) {
      if (attempt < config.maxRetries) {
        const delay = Math.pow(2, attempt) * 1000;
        console.warn(
          `Batch at index ${startIndex} failed (attempt ${attempt}), retrying in ${delay}ms...`,
          error
        );
        await sleep(delay);
        return this.processBatch(headers, rows, startIndex, attempt + 1);
      }
      throw error;
    }
  }

  async extract(
    headers: string[],
    rows: CsvRow[],
    onProgress?: (current: number, total: number) => void
  ): Promise<ImportResult> {
    const imported: CrmRecord[] = [];
    const skipped: SkippedRecord[] = [];
    const batchSize = config.batchSize;
    const totalBatches = Math.ceil(rows.length / batchSize);

    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const batchNum = Math.floor(i / batchSize) + 1;

      onProgress?.(batchNum, totalBatches);

      try {
        const aiRecords = await this.processBatch(headers, batch, i);

        for (let j = 0; j < batch.length; j++) {
          const rowIndex = i + j;
          const aiRecord = aiRecords.find((r) => r.rowIndex === rowIndex);

          if (!aiRecord) {
            const fallback = ruleBasedFallback(batch[j], rowIndex);
            if (fallback.record) imported.push(fallback.record);
            else if (fallback.skipped) skipped.push(fallback.skipped);
            continue;
          }

          if (aiRecord.skipped) {
            skipped.push({
              rowIndex,
              reason: aiRecord.skipReason || "Skipped by AI — no valid contact info",
              originalData: batch[j],
            });
            continue;
          }

          const crmRecord = toCrmRecord(aiRecord);

          if (!hasContactInfo(crmRecord.email, crmRecord.mobile_without_country_code)) {
            skipped.push({
              rowIndex,
              reason: "Record has neither email nor mobile number",
              originalData: batch[j],
            });
          } else {
            imported.push(crmRecord);
          }
        }
      } catch (error) {
        console.error(`Batch ${batchNum} failed after retries, using rule-based fallback`, error);
        for (let j = 0; j < batch.length; j++) {
          const rowIndex = i + j;
          const fallback = ruleBasedFallback(batch[j], rowIndex);
          if (fallback.record) imported.push(fallback.record);
          else if (fallback.skipped) skipped.push(fallback.skipped);
        }
      }
    }

    return {
      imported,
      skipped,
      totalImported: imported.length,
      totalSkipped: skipped.length,
      totalProcessed: rows.length,
    };
  }
}

export function createExtractor(): AiExtractor | null {
  if (!config.openaiApiKey) return null;
  return new AiExtractor();
}
