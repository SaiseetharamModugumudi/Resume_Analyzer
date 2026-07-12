import {
  CrmRecord,
  CsvRow,
  ImportResult,
  SkippedRecord,
} from "../types/crm";
import { hasContactInfo, normalizeCountryCode, parsePhoneNumber } from "../utils/phone";

function mapStatus(raw: string): CrmRecord["crm_status"] {
  const lower = raw.toLowerCase();
  if (/sale|closed|won|convert/i.test(lower)) return "SALE_DONE";
  if (/bad|reject|junk|not interested/i.test(lower)) return "BAD_LEAD";
  if (/not dialed|no answer|busy|did not|rnr|dnc/i.test(lower)) return "DID_NOT_CONNECT";
  if (/good|follow|interested|hot/i.test(lower)) return "GOOD_LEAD_FOLLOW_UP";
  return "";
}

function mapDataSource(raw: string): CrmRecord["data_source"] {
  const lower = raw.toLowerCase().replace(/[\s-]+/g, "_");
  const sources = [
    "leads_on_demand",
    "meridian_tower",
    "eden_park",
    "varah_swamy",
    "sarjapur_plots",
  ];
  return (sources.find((s) => lower.includes(s.replace(/_/g, "")) || lower.includes(s)) ||
    "") as CrmRecord["data_source"];
}

export function extractWithRules(headers: string[], rows: CsvRow[]): ImportResult {
  const imported: CrmRecord[] = [];
  const skipped: SkippedRecord[] = [];

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex];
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

    const email = findValue("email", "mail", "e-mail");
    const rawMobile = findValue("mobile", "phone", "contact", "whatsapp", "cell");
    const countryCodeHint = findValue("countrycode", "dialcode", "isd");
    const parsed = parsePhoneNumber(rawMobile, countryCodeHint);

    const record: CrmRecord = {
      created_at:
        findValue("created", "date", "timestamp", "submission", "added") || "",
      name: findValue("name", "fullname", "leadname", "contactname", "customer") || "",
      email,
      country_code: normalizeCountryCode(parsed.countryCode || "91"),
      mobile_without_country_code: parsed.mobile,
      company: findValue("company", "organization", "business", "org") || "",
      city: findValue("city", "location", "addresscity") || "",
      state: findValue("state", "province", "statename") || "",
      country: findValue("country", "nation") || "",
      lead_owner: findValue("owner", "assigned", "agent", "leadowner") || "",
      crm_status: mapStatus(findValue("status", "stage", "crmstatus", "leadstage")),
      crm_note: findValue("note", "remark", "comment", "notes", "comments", "description") || "",
      data_source: mapDataSource(findValue("source", "project", "campaign", "datasource")),
      possession_time: findValue("possession") || "",
      description: findValue("desc", "details") || "",
    };

    if (!hasContactInfo(record.email, record.mobile_without_country_code)) {
      skipped.push({
        rowIndex,
        reason: "Record has neither email nor mobile number",
        originalData: row,
      });
    } else {
      imported.push(record);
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
