import { describe, it, expect } from "vitest";
import { parseCsvBuffer } from "./csvParser";

describe("csvParser", () => {
  it("parses CSV with headers and rows", () => {
    const csv = `name,email,phone
John Doe,john@example.com,9876543210
Jane Smith,jane@example.com,9876543211`;

    const result = parseCsvBuffer(Buffer.from(csv));

    expect(result.headers).toEqual(["name", "email", "phone"]);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0].name).toBe("John Doe");
    expect(result.rows[0].email).toBe("john@example.com");
  });

  it("skips empty rows", () => {
    const csv = `name,email
John,john@example.com

Jane,jane@example.com`;

    const result = parseCsvBuffer(Buffer.from(csv));
    expect(result.rows).toHaveLength(2);
  });

  it("trims header names", () => {
    const csv = ` name , email 
John,john@example.com`;

    const result = parseCsvBuffer(Buffer.from(csv));
    expect(result.headers).toEqual(["name", "email"]);
  });
});
