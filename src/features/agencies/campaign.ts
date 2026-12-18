export function agencyAttribution(input: Record<string, unknown>): Record<string, string> {
  const result: Record<string, string> = {};
  const rules: Record<string, RegExp> = {
    utm_source: /^(linkedin|email)$/, utm_medium: /^(organic|outbound)$/,
    utm_campaign: /^engineering_engine_founding$/, utm_content: /^(profile|post|agency_outreach)$/, utm_term: /^(engineering|agencies)$/,
    landingPath: /^\/(en\/for-agencies|es\/para-agencias)\/?$/,
    referringPath: /^\/(en|es)(\/(projects|proyectos|how-i-work|como-trabajo|about|sobre-mi))?\/?$/,
  };
  for (const [key, rule] of Object.entries(rules)) {
    if (typeof input[key] === 'string' && rule.test(input[key])) result[key] = input[key];
  }
  return result;
}