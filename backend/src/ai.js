import fetch from "node-fetch";

// ─── MOCK AI (no API key needed) ─────────────────────────────────────────────

const DEPT_RULES = [
  { keywords: ["database","db","sql","query","data corruption","migration"],  dept: "Engineering",  category: "DB",      sev: "Critical" },
  { keywords: ["server","down","crash","performance","memory","cpu","deploy"], dept: "Engineering",  category: "Server",  sev: "Critical" },
  { keywords: ["bug","error","exception","broken","not working","crash"],      dept: "Engineering",  category: "Bug",     sev: "High"     },
  { keywords: ["feature","request","improvement","enhancement","add"],        dept: "Product",      category: "Feature", sev: "Low"      },
  { keywords: ["payroll","salary","reimbursement","expense","invoice"],       dept: "Finance",      category: "Billing", sev: "Medium"   },
  { keywords: ["billing","payment","invoice","charge","refund"],              dept: "Finance",      category: "Billing", sev: "Medium"   },
  { keywords: ["leave","vacation","hr","policy","onboarding","benefit"],      dept: "HR",           category: "HR",      sev: "Low"      },
  { keywords: ["access","permission","login","account","locked","vpn"],       dept: "IT",           category: "Access",  sev: "High"     },
  { keywords: ["network","wifi","internet","firewall","connection"],          dept: "IT",           category: "Access",  sev: "Medium"   },
  { keywords: ["legal","compliance","contract","gdpr","privacy","policy"],    dept: "Legal",        category: "Other",   sev: "High"     },
  { keywords: ["marketing","content","brand","campaign","social"],            dept: "Marketing",    category: "Other",   sev: "Low"      },
];

const AUTO_RESOLVE_KEYWORDS = [
  "password reset", "how to", "how do i", "where can i", "what is",
  "policy", "faq", "guide", "help me find", "apply for leave",
  "leave policy", "reset password", "forgot password", "status of",
  "business hours", "office hours", "contact"
];

const AUTO_RESPONSES = {
  "password reset": `To reset your password, please follow these steps:\n\n1. Go to the login page and click "Forgot Password"\n2. Enter your registered email address\n3. Check your inbox for a reset link (check spam too)\n4. Click the link and set a new password (min. 8 characters, include numbers & symbols)\n5. Log in with your new password\n\nIf you still face issues after 10 minutes, please contact IT Support at it-support@company.com.`,
  "leave": `To apply for leave, please follow this process:\n\n1. Log into the HR Portal (hr.company.com)\n2. Navigate to "My Leave" → "Apply for Leave"\n3. Select the leave type (Annual/Sick/Casual) and dates\n4. Add a brief reason and submit\n5. Your manager will receive an approval request automatically\n\nLeave Policy Summary:\n• Annual Leave: 18 days/year (must be applied 3 days in advance)\n• Sick Leave: 12 days/year (medical certificate required for >2 consecutive days)\n• Casual Leave: 6 days/year\n\nFor urgent queries, contact HR at hr@company.com.`,
  "default": `Thank you for reaching out! Based on your query, here is the information you need:\n\nOur team has reviewed your request and can confirm that the relevant documentation and self-service options are available in the company portal at portal.company.com.\n\nFor immediate assistance:\n• IT Support: it-support@company.com | Ext. 1001\n• HR Team: hr@company.com | Ext. 1002  \n• Finance: finance@company.com | Ext. 1003\n\nYour ticket has been logged and someone from the relevant team will follow up within 1 business day if further action is needed.`
};

function mockSentiment(text) {
  const t = text.toLowerCase();
  if (/(urgent|critical|asap|immediately|unacceptable|frustrated|angry|terrible|worst)/.test(t)) return "Frustrated";
  if (/(please|thank|appreciate|kindly|would you|could you)/.test(t)) return "Polite";
  return "Neutral";
}

function pickAutoResponse(text) {
  const t = text.toLowerCase();
  if (/(password|reset|forgot)/.test(t)) return AUTO_RESPONSES["password reset"];
  if (/(leave|vacation|time off|holiday)/.test(t)) return AUTO_RESPONSES["leave"];
  return AUTO_RESPONSES["default"];
}

function bestEmployee(employees, dept, text) {
  const t = text.toLowerCase();
  const deptEmps = employees.filter(e => e.department === dept && e.availability === "Available");
  if (!deptEmps.length) return null;
  // Score by skill match + low load
  const scored = deptEmps.map(e => {
    const skills = e.skill_tags.toLowerCase().split(",");
    const skillMatch = skills.filter(s => t.includes(s.trim())).length;
    const loadPenalty = (e.open_tickets || 0) * 0.5;
    return { ...e, score: skillMatch - loadPenalty };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}

export function mockAnalyzeTicket(title, description, employees) {
  const text = `${title} ${description}`.toLowerCase();

  // Check if auto-resolvable
  const isAutoResolvable = AUTO_RESOLVE_KEYWORDS.some(k => text.includes(k));

  // Find matching rule
  let matched = DEPT_RULES.find(r => r.keywords.some(k => text.includes(k)));
  if (!matched) matched = { dept: "IT", category: "Other", sev: "Medium" };

  // Override severity: critical/high tickets can't be auto-resolved
  let severity = matched.sev;
  const explicitCritical = /(critical|urgent|production|down|broken|crash|emergency)/.test(text);
  if (explicitCritical) severity = "Critical";

  const shouldAutoResolve = isAutoResolvable && !["Critical","High"].includes(severity);
  const assignee = shouldAutoResolve ? null : bestEmployee(employees, matched.dept, text);

  const confidence = shouldAutoResolve
    ? 0.82 + Math.random() * 0.15
    : 0.70 + Math.random() * 0.25;

  const estTime = {
    Critical: "2–4 hours", High: "4–8 hours", Medium: "1–2 days", Low: "3–5 days"
  }[severity];

  const summaries = {
    "DB":      `The user is reporting a database-related issue. ${shouldAutoResolve ? "This appears to be an informational query that can be resolved automatically." : "This requires investigation by the Engineering team."}`,
    "Server":  `A server or infrastructure issue has been reported. Immediate attention from DevOps/Engineering is required to assess the impact.`,
    "Bug":     `A software bug or unexpected behaviour has been reported. The Engineering team needs to investigate and provide a fix.`,
    "Feature": `The user has submitted a feature request or improvement suggestion. This will be reviewed by the Product team.`,
    "Billing": `A billing or payroll-related issue has been raised. ${shouldAutoResolve ? "This is a general billing query that can be addressed with standard information." : "The Finance team needs to review and resolve this."}`,
    "HR":      `An HR-related query has been submitted. ${shouldAutoResolve ? "This is an informational request about HR policies that can be auto-resolved." : "The HR team will handle this accordingly."}`,
    "Access":  `An access or permissions issue has been reported. The IT team needs to verify and restore the appropriate access.`,
    "Other":   `A general support request has been submitted. ${shouldAutoResolve ? "This appears to be an informational query." : "Routing to the relevant team for resolution."}`
  };

  return {
    category: matched.category,
    ai_summary: summaries[matched.category] || summaries["Other"],
    severity,
    sentiment: mockSentiment(description),
    resolution_path: shouldAutoResolve ? "Auto-resolve" : "Assign",
    suggested_department: shouldAutoResolve ? null : matched.dept,
    suggested_employee_id: assignee?.id || null,
    suggested_employee_name: assignee?.name || null,
    confidence_score: parseFloat(confidence.toFixed(2)),
    estimated_resolution_time: estTime,
    auto_response: shouldAutoResolve ? pickAutoResponse(text) : null,
  };
}

// ─── REAL CLAUDE API ──────────────────────────────────────────────────────────

export async function analyzeTicket(title, description, employees) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Fall back to mock if no key set
  if (!apiKey || apiKey === "sk-ant-your-key-here") {
    console.log("ℹ️  No API key — using mock AI analysis");
    return mockAnalyzeTicket(title, description, employees);
  }

  const employeeList = employees
    .filter(e => e.availability !== "On Leave" && e.active)
    .map(e =>
      `- ID:${e.id} | ${e.name} | ${e.department} | ${e.role} | Skills: ${e.skill_tags} | Load: ${e.open_tickets} tickets | Status: ${e.availability}`
    ).join("\n");

  const prompt = `You are an AI ticketing system analyst. Analyze this support ticket and return a JSON object only.

TICKET TITLE: ${title}
TICKET DESCRIPTION: ${description}

AVAILABLE EMPLOYEES:
${employeeList}

Return ONLY valid JSON (no markdown, no explanation) with these exact fields:
{
  "category": "<one of: Billing, Bug, Access, HR, Server, DB, Feature, Other>",
  "ai_summary": "<2-3 sentence summary of the issue>",
  "severity": "<one of: Critical, High, Medium, Low>",
  "sentiment": "<one of: Frustrated, Neutral, Polite>",
  "resolution_path": "<one of: Auto-resolve, Assign>",
  "suggested_department": "<department name or null>",
  "suggested_employee_id": <employee ID integer or null>,
  "suggested_employee_name": "<name or null>",
  "confidence_score": <0.0 to 1.0>,
  "estimated_resolution_time": "<e.g. 2 hours, 1 day, 30 minutes>",
  "auto_response": "<if Auto-resolve: write a professional specific response. Otherwise null>"
}

Rules:
- Auto-resolve ONLY for: password resets, FAQs, how-to questions, HR policy lookups, status queries
- Critical/High tickets must be Assigned, never Auto-resolved
- Pick the best employee by skill match + low load + Available status
- Return ONLY JSON, nothing else`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    console.error("Claude API error, falling back to mock");
    return mockAnalyzeTicket(title, description, employees);
  }

  const data = await response.json();
  let text = data.content[0].text.trim();
  if (text.startsWith("```")) {
    text = text.split("```")[1];
    if (text.startsWith("json")) text = text.slice(4);
  }
  return JSON.parse(text.trim());
}

export function fallbackAnalysis() {
  return {
    category: "Other",
    ai_summary: "Analysis unavailable. Please review manually.",
    severity: "Medium",
    sentiment: "Neutral",
    resolution_path: "Assign",
    suggested_department: null,
    suggested_employee_id: null,
    suggested_employee_name: null,
    confidence_score: 0.5,
    estimated_resolution_time: "Unknown",
    auto_response: null,
  };
}
