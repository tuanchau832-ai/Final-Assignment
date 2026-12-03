import type { ReportSection } from "./types";
import { references } from "./references";
import { pilotDetailRows } from "./four-month-budget";
import { currentCostComparisonRows } from "./current-cost-comparison";
import { referenceAdditionRows } from "./reference-cost-scenario";

export default {
  title: "Supporting documents",
  label: "Supporting documents",
  summary:
    "Find the project records, supporting evidence, AI documentation, and group declaration that accompany the report.",
  topics: [
    {
      id: "brief-and-evidence",
      title: "Reverse brief and evidence records",
      pending:
        "Add the agreed reverse brief and approved supporting material, including criteria rationale, options scoring, test evidence, and dated price records. Remove personal details that are not approved for release.",
    },
    {
      id: "ai-declaration",
      title: "AI use or non-use declaration",
      pending:
        "Add the team’s actual declaration. Record what was used, where, why, and how the team checked the output.",
    },
    {
      id: "prompt-log",
      title: "Bá Nguyên — AI use and selected prompt evidence",
      paragraphs: [
        {
          text: "Bá Nguyên used OpenAI Codex / ChatGPT to help organise cost research, explain pricing assumptions, review consistency between report sections and prepare presentation wording. AI was used to support the work and make the evidence easier to review; product sources, calculations and project decisions still require human checking.",
        },
        {
          text: "The screenshots below show all AI-assisted work on the project.",
        },
      ],
      documents: [
        {
          title: "View all 69 supplied AI screenshots (full gallery)",
          url: "/documents/ba-nguyen-ai-screenshots.html",
        },
      ],
      figure: {
        id: "ai-evidence-plan",
        caption:
          "Figure F1. Planning the cost analysis: the prompt requests a detailed work plan, and the output sets out the research, calculations and verification steps.",
        image: {
          src: "/images/ba-nguyen-ai-evidence/01-work-plan.png",
          alt: "English prompt requesting Bá Nguyên's work plan and the AI response listing cost analysis tasks.",
        },
      },
    },
    {
      id: "ai-pilot-checklist",
      title: "Pilot scope and decisions",
      paragraphs: [
        {
          text: "This exchange revisits the checklist for the one-station, four-month pilot. The output identifies figures, maintenance and branch decisions that needed clarification before implementation.",
        },
      ],
      figure: {
        id: "ai-evidence-pilot",
        caption:
          "Figure F2. The checklist prompt and the AI's clarification questions about the proposed pilot.",
        image: {
          src: "/images/ba-nguyen-ai-evidence/02-pilot-checklist.png",
          alt: "Prompt about the pilot checklist and response asking about cost, visits, appendices and branch.",
        },
      },
    },
    {
      id: "ai-price-evidence",
      title: "Interpreting cost evidence",
      paragraphs: [
        {
          text: "The response distinguishes supplier listings from planning amounts informed by market references. This distinction helps prevent an estimated allowance from being represented as a supplier quotation.",
        },
      ],
      figure: {
        id: "ai-evidence-prices",
        caption:
          "Figure F3. Prompt and output explaining how listed prices and provisional planning amounts are described.",
        image: {
          src: "/images/ba-nguyen-ai-evidence/03-price-evidence.png",
          alt: "Prompt asking whether website figures are estimates or market references and the AI's explanation.",
        },
      },
    },
    {
      id: "ai-cost-consistency",
      title: "Checking the cost summary",
      paragraphs: [
        {
          text: "This exchange reviews the one-station budget across Implementation and the appendix. The output compares the cost categories and total, while limiting its conclusion to the source text reviewed.",
        },
      ],
      figure: {
        id: "ai-evidence-consistency",
        caption:
          "Figure F4. Prompt and output comparing the Implementation table with the appendix budget.",
        image: {
          src: "/images/ba-nguyen-ai-evidence/04-cost-consistency.png",
          alt: "Prompt requesting a website cost consistency check and a comparison of the four-month budget.",
        },
      },
    },
    {
      id: "ai-presentation-support",
      title: "Presentation preparation",
      paragraphs: [
        {
          text: "AI also supported an English presentation script and possible questions about cost. The response distinguishes the proposed four-month pilot from the earlier three-year scenario and identifies funding and field validation as unconfirmed.",
        },
      ],
      figure: {
        id: "ai-evidence-presentation",
        caption:
          "Figure F5. Prompt and output reviewing the presentation script and anticipated cost questions.",
        image: {
          src: "/images/ba-nguyen-ai-evidence/05-presentation.png",
          alt: "Prompt asking for a revised presentation script and AI output summarising changes and cost questions.",
        },
      },
    },
    {
      id: "group-declaration",
      title: "Group contribution declaration",
      table: {
        id: "contributions",
        caption: "Table 6. Group contribution declaration",
        columns: [
          "Team member",
          "Actual contribution",
          "Supporting evidence",
          "Confirmation",
        ],
        rows: [
          [
            "Lê Nguyễn Bá Nguyên",
            "AI-assisted cost research, explicit allowances, budget arithmetic, affordability proposal, APA checks, concise cost copy, integration and QA records",
            "Own branch history; cost model, price captures, selected AI screenshots and dated handoff",
            "Recorded for Bá Nguyên; team-wide approval not claimed",
          ],
        ],
        pending:
          "Other contributions and the final team declaration still require their own evidence and confirmation.",
      },
    },
    {
      id: "cost-budget-detail",
      title: "Appendix E — cost ledger and assumptions",
      paragraphs: [
        {
          text: "The proposed hardware pilot is one Tô Lịch station for four months; the three-river software demo is separate. The ledger retains starter pH buffers and KCl in setup; the additional supplies allowance excludes these. Two visits are budgeted in months 2 and 4; manufacturer guidance for more frequent care remains a limitation. A 5,000,000 VND enclosure allowance includes five nominal glass sheets and provisional fittings; advertising is a separate 5,000,000 VND one-off allowance. The main station structure is assumed to last up to seven years if undamaged; sensors and batteries may need earlier replacement. Prices are listings or planning amounts, not supplier quotations.",
          citations: references.filter((r) =>
            [
              "fdi-labour-benchmark",
              "tiasang-labour-benchmark",
              "dfrobot-do-maintenance",
              "dfrobot-ph-calibration",
              "dfrobot-turbidity",
              "render-storage-benchmark",
              "lalamove-freight-benchmark",
              "recycling-scope-benchmark",
              "glass-hanoi",
            ].includes(r.id),
          ),
        },
      ],
      table: {
        id: "cost-budget-ledger",
        caption: "Appendix E1. Four-month pilot ledger; quantities and VND",
        columns: [
          "Item",
          "Quantity",
          "Unit VND",
          "Amount VND",
          "Evidence class",
          "Assumptions and scope",
        ],
        rows: pilotDetailRows,
        wide: true,
        scrollHint:
          "Scroll horizontally for quantities, evidence class and exclusions.",
      },
      documents: [
        {
          title: "Four-month budget and assumptions",
          url: "/documents/four-month-pilot-2026-12-01.html",
        },
      ],
    },
    {
      id: "cost-configuration-comparison",
      title: "Appendix E2 — controller comparison",
      table: {
        id: "controller-comparison",
        caption:
          "One-station controller comparison in native currencies; Q190 chosen for costing",
        columns: [
          "Configuration",
          "One-station VND portion",
          "One-station USD portion",
          "Limits",
        ],
        rows: currentCostComparisonRows.map((row) => [row[0], row[1], row[2], row[5]]),
        wide: true,
      },
    },

  ],
} satisfies ReportSection;
