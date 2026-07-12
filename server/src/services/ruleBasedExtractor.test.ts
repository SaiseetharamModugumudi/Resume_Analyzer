import { describe, it, expect } from "vitest";
import { extractWithRules } from "./ruleBasedExtractor";

describe("ruleBasedExtractor", () => {
  it("maps Facebook-style CSV columns", () => {
    const headers = ["Lead Name", "Email Address", "Phone Number", "Status"];
    const rows = [
      {
        "Lead Name": "Rahil Mohammad",
        "Email Address": "rahil@example.com",
        "Phone Number": "+919876543210",
        Status: "Good Lead",
      },
    ];

    const result = extractWithRules(headers, rows);
    expect(result.totalImported).toBe(1);
    expect(result.imported[0].name).toBe("Rahil Mohammad");
    expect(result.imported[0].email).toBe("rahil@example.com");
    expect(result.imported[0].crm_status).toBe("GOOD_LEAD_FOLLOW_UP");
  });

  it("skips rows without email or mobile", () => {
    const headers = ["name", "company"];
    const rows = [{ name: "No Contact", company: "ABC" }];

    const result = extractWithRules(headers, rows);
    expect(result.totalSkipped).toBe(1);
    expect(result.totalImported).toBe(0);
  });
});
