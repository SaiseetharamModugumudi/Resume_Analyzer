export function normalizeCountryCode(code: string): string {
  const cleaned = code.trim();
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned.replace(/\D/g, "")}`;
}

export function parsePhoneNumber(
  raw: string,
  existingCountryCode = ""
): { countryCode: string; mobile: string } {
  const cleaned = raw.replace(/[\s()-]/g, "");

  if (cleaned.startsWith("+91") && cleaned.length >= 13) {
    return { countryCode: "+91", mobile: cleaned.slice(3) };
  }
  if (/^91\d{10}$/.test(cleaned)) {
    return { countryCode: "+91", mobile: cleaned.slice(2) };
  }
  if (cleaned.startsWith("+")) {
    const match = cleaned.match(/^(\+1)(\d{10})$/);
    if (match) return { countryCode: match[1], mobile: match[2] };
    const match91 = cleaned.match(/^(\+91)(\d{10})$/);
    if (match91) return { countryCode: match91[1], mobile: match91[2] };
    const generic = cleaned.match(/^(\+\d{1,3})(\d{6,})$/);
    if (generic) return { countryCode: generic[1], mobile: generic[2] };
  }

  const digits = cleaned.replace(/\D/g, "");
  if (existingCountryCode) {
    return {
      countryCode: normalizeCountryCode(existingCountryCode),
      mobile: digits,
    };
  }

  return { countryCode: digits.length === 10 ? "+91" : "", mobile: digits };
}

export function hasContactInfo(email: string, mobile: string): boolean {
  const hasEmail = email.trim().length > 0 && email.includes("@");
  const hasMobile = mobile.replace(/\D/g, "").length >= 6;
  return hasEmail || hasMobile;
}
