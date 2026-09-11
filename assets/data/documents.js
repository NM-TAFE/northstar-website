/* Shared document model consumed by all views and search. Dates are authored,
   fictional release metadata, not browser-generated review or approval claims. */
(function () {
  const slug = (value) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const sources = {
    whs: {
      title: "WorkSafe WA — incident notification guidance",
      url: "https://www.worksafe.wa.gov.au/sites/default/files/announcements/231149_GL_IncidentNotification.pdf",
    },
    privacy: {
      title: "OAIC — small business and Privacy Act coverage",
      url: "https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/organisations/small-business",
    },
    breach: {
      title: "OAIC — Notifiable Data Breaches scheme",
      url: "https://www.oaic.gov.au/privacy/notifiable-data-breaches",
    },
    people: {
      title: "Fair Work Ombudsman — flexible working arrangements",
      url: "https://www.fairwork.gov.au/employment-conditions/flexibility-in-the-workplace/flexible-working-arrangements",
    },
  };
  const contexts = {
    governance: [
      "All employees, officers and contractors making decisions or handling Northstar business records.",
      "Accountability requires a traceable decision, an authorised approver and a record that can be independently reviewed.",
      "Risk and Compliance maintains governance registers and advises on conflicts. Executive reviews material exceptions and managers ensure decisions remain within delegated authority.",
      "Delegation: a recorded authority to make a particular decision. Conflict: an interest that may affect, or appear to affect, impartial judgement.",
    ],
    people: [
      "Employees and managers across recruitment, employment, remote work and company-related activities.",
      "Decisions must be fair, evidence-based and respectful. Consult People and Culture where individual needs or employment conditions require interpretation.",
      "Managers communicate expectations and act on concerns. People and Culture advises on employment conditions and fair process; employees provide accurate information and participate in agreed reviews.",
      "Reasonable adjustment: a change considered to remove a participation barrier. Support person: a person who assists an employee during a workplace process.",
    ],
    whs: [
      "Employees, contractors and visitors at company-managed workplaces and employees undertaking authorised remote work.",
      "Consult affected workers, eliminate hazards where reasonably practicable and minimise remaining risk. Stop and seek help when a task cannot be performed safely.",
      "Managers implement and verify controls with workers. The WHS Coordinator advises on assessments and reporting; Executive provides oversight and resources. Workers report hazards and follow safe instructions.",
      "Hazard: a source of potential harm. Risk: the likelihood and consequence of harm. Near miss: an event that could have caused injury or illness.",
    ],
    technology: [
      "Employees, contractors and service providers accessing Northstar devices, accounts, networks or information systems.",
      "Use least privilege, supported systems and layered protection. Business urgency does not itself authorise bypassing a security control.",
      "ICT administers technical controls and investigates incidents. System owners approve access and business risk; managers confirm role needs and workers report unexpected activity.",
      "System owner: the role accountable for a service and its access decisions. Least privilege: only the access needed for the approved task. MFA: authentication using more than one factor.",
    ],
    ai: [
      "Employees, contractors and sponsors proposing, procuring or using AI for Northstar work, including free trials and integrated features.",
      "AI may assist work within approved boundaries. A named human remains responsible for decisions, validation and the consequences of use.",
      "The sponsor defines the purpose and evaluates outcomes. ICT reviews security, the Privacy Officer reviews personal information and Risk maintains the AI register. Executive reviews high-impact proposals.",
      "Public AI service: a service without Northstar organisational approval. Approved AI service: a service authorised for specific uses and data classes. Personal information: information about an identified or reasonably identifiable individual.",
    ],
    privacy: [
      "Anyone collecting, accessing, sharing, storing or disposing of Northstar business records or personal information.",
      "Use only the information needed for a defined purpose. Protect it throughout its lifecycle and keep evidence of material handling decisions.",
      "Information owners approve purposes and access. The Privacy Officer assesses privacy questions and incidents. ICT implements storage controls and Risk maintains retention and hold arrangements.",
      "Personal information: information about an identified or reasonably identifiable individual. Hold: a direction to suspend disposal. Record owner: the role accountable for the business record.",
    ],
    finance: [
      "Employees making financial commitments, handling supplier details, approving payments or holding company assets.",
      "Value for money includes whole-of-life cost, risk and suitability. Approval must precede commitment and the approver must be independent of the benefit.",
      "Requesters document the need and receipt. Delegates check authority and budget. Finance verifies records and payment controls; contract owners monitor delivery.",
      "Commitment: the total amount Northstar agrees to pay. Delegate: a role with recorded approval authority. Purchase order: Finance’s authorised record of a purchase.",
    ],
    customers: [
      "Employees and contractors serving customers, engaging external parties or communicating on behalf of Northstar.",
      "Be clear about what can be promised, make communication accessible and protect the information entrusted to Northstar.",
      "The business sponsor owns the interaction and record. Customer Services coordinates service concerns; Executive authorises public representation and specialist teams review privacy, safety and procurement issues.",
      "Sponsor: the Northstar role accountable for an engagement. Complaint: an expression of dissatisfaction requiring a response. Authorised spokesperson: a role permitted to speak for Northstar.",
    ],
    facilities: [
      "Workers, contractors and visitors using Northstar premises, physical access credentials and shared work areas.",
      "Protect people first. Authorise access for an identified purpose, keep an accountable custodian and avoid disclosing unnecessary security details.",
      "Facilities administers access and physical registers. Managers approve business needs. Hosts supervise visitors and workers report missing credentials and unsafe conditions promptly.",
      "Custodian: the person assigned responsibility for an item. Host: the employee responsible for a visitor. Access credential: a card, key or other means of entry.",
    ],
    sustainability: [
      "Employees and contractors using company resources or specifying goods and services for Northstar.",
      "Reduce avoidable consumption and use evidence when comparing environmental impacts. Safety, accessibility and information protection remain requirements.",
      "Operations tracks improvements and coordinates reviews. Facilities manages collection and building issues; purchasing managers record whole-of-life considerations.",
      "Whole-of-life impact: effects from acquisition through use and disposal. Specialist waste: material requiring a dedicated collection or treatment process.",
    ],
  };
  const links = {
    governance: [
      "Code of Conduct",
      "Document Control Policy",
      "Risk Management Policy",
      "Fraud Reporting Procedure",
    ],
    people: [
      "Code of Conduct",
      "Employee Grievance Policy",
      "Complete employee onboarding",
      "Leave Policy",
    ],
    whs: [
      "Work Health and Safety Policy",
      "Report a hazard",
      "Report a workplace incident",
      "Emergency Contacts",
    ],
    technology: [
      "Information Security Policy",
      "Acceptable Use of ICT Policy",
      "Request system access",
      "Security Incident Response Procedure",
    ],
    ai: [
      "Artificial Intelligence Acceptable Use Policy",
      "AI Risk Assessment Procedure",
      "Data Classification Policy",
      "AI Procurement and Approval Procedure",
    ],
    privacy: [
      "Data Classification Policy",
      "Records Management Policy",
      "Data Breach Response Procedure",
      "Secure Disposal Procedure",
    ],
    finance: [
      "Financial Delegations",
      "Purchasing and Procurement Policy",
      "Procurement Procedure",
      "Submit an expense",
    ],
    customers: [
      "Customer Service Policy",
      "Privacy Policy",
      "Complaints Handling Procedure",
      "Contractor Management Policy",
    ],
    facilities: [
      "Workplace Security Policy",
      "Building Access Procedure",
      "Emergency Contacts",
      "Evacuation Procedure",
    ],
    sustainability: [
      "Environmental Sustainability Policy",
      "Waste Management Procedure",
      "Sustainable Procurement Guidelines",
      "Purchasing and Procurement Policy",
    ],
  };
  function metadata(title, category, index, documentType) {
    return {
      id: `${category.id.toUpperCase()}-${String(index + 1).padStart(3, "0")}`,
      slug: slug(title),
      title,
      documentType,
      category: category.id,
      owner: category.owner,
      contact: category.contact,
      version: index % 3 === 0 ? "2.1" : index % 3 === 1 ? "1.2" : "1.0",
      status: "Current",
      effectiveDate: "2026-07-01",
      reviewedDate: "2026-06-24",
      reviewDate: "2027-07-01",
      classification: "Internal",
      approvedBy:
        documentType === "Policy"
          ? "Executive Management Team"
          : `${category.owner} Lead`,
      keywords: [
        category.name,
        category.owner,
        ...(category.id === "technology"
          ? ["ICT", "IT", "security", "systems"]
          : []),
        ...(category.id === "people" ? ["HR", "employment", "staff"] : []),
      ],
      relatedDocuments: links[category.id]
        .map(slug)
        .filter((id) => id !== slug(title)),
      references:
        category.id === "whs"
          ? [sources.whs]
          : category.id === "privacy"
            ? [sources.privacy, sources.breach]
            : title.includes("Flexible")
              ? [sources.people]
              : [],
      changeSummary:
        "Scheduled review of responsibilities, approval steps and related documents.",
    };
  }
  const docs = [];
  window.NORTHSTAR_CATEGORIES.forEach((category) => {
    window.NORTHSTAR_CONTENT[category.id]
      .trim()
      .split("\n")
      .forEach((row, index) => {
        const [title, summary, requirements] = row.split("|");
        const type = title.endsWith("Procedure")
          ? "Procedure"
          : title.endsWith("Standard")
            ? "Standard"
            : title.endsWith("Guidelines") ||
                title === "Emergency Contacts" ||
                title === "WHS Responsibilities"
              ? "Guide"
              : "Policy";
        const d = metadata(title, category, index, type);
        const [scope, principles, responsibilities, definitions] =
          contexts[category.id];
        d.summary = summary;
        d.sections =
          type === "Procedure"
            ? [
                { heading: "Purpose", text: summary },
                {
                  heading: "When to use this procedure",
                  text: `Use this procedure when undertaking ${title.replace(/ Procedure$/, "").toLowerCase()} as part of Northstar work. Apply it before completing or closing the activity, including work carried out by a contractor.`,
                },
                { heading: "Responsibilities", text: responsibilities },
                {
                  heading: "Before you begin",
                  text: `Identify the affected activity, responsible owner and relevant existing records. Check the linked requirements and use an approved restricted channel for personal or confidential information. Urgent safety or security reporting must not wait for complete paperwork.`,
                },
                { heading: "Procedure", steps: requirements.split("~") },
                {
                  heading: "What happens next",
                  text: `The responsible owner checks the outcome, records outstanding actions with a due date and advises the requester. Keep the matter open if an approval, control or follow-up remains unresolved.`,
                },
                {
                  heading: "Escalation",
                  text: `Contact the ${category.owner} Lead if the activity cannot be completed safely, approval is unclear or an action is overdue. If that role is involved in the concern, contact Risk and Compliance or the Executive governance delegate. Call 000 for an immediate emergency.`,
                },
                {
                  heading: "Records",
                  text: `Keep the request or report, relevant evidence, approvals, action owners and completion outcome in the approved ${category.owner} repository. Apply the records retention schedule and any active hold; restrict sensitive information to authorised handlers.`,
                },
              ]
            : [
                { heading: "Purpose", text: summary },
                { heading: "Scope", text: scope },
                {
                  heading: "Policy statement",
                  text: `Northstar requires the following controls for ${title.replace(/ Policy$| Standard$| Guidelines$/, "").toLowerCase()}. Managers must make the requirements available before assigning related work and resolve unclear authority with the document owner.`,
                },
                { heading: "Principles", text: principles },
                { heading: "Responsibilities", text: responsibilities },
                { heading: "Requirements", items: requirements.split("~") },
                {
                  heading: "Breaches / non-compliance",
                  text: `Report suspected departures to the document owner promptly. The owner assesses immediate risks, records corrective actions and involves People and Culture for any employment response. Findings must follow a fair process; an allegation alone is not a finding. Escalate concerns about the owner to Risk or an uninvolved Executive delegate.`,
                },
                { heading: "Definitions", text: definitions },
              ];
        docs.push(d);
      });
  });
  window.NORTHSTAR_TASKS.trim()
    .split("\n")
    .forEach((row, index) => {
      const [
        title,
        categoryId,
        use,
        preparation,
        steps,
        outcome,
        records,
        related,
      ] = row.split("|");
      const category = window.NORTHSTAR_CATEGORIES.find(
        (c) => c.id === categoryId,
      );
      const d = metadata(title, category, 200 + index, "Procedure");
      d.summary = use;
      d.relatedDocuments = [...new Set([slug(related), ...d.relatedDocuments])];
      d.sections = [
        {
          heading: "Purpose",
          text: `${title} with a clear record, responsible owner and follow-up.`,
        },
        { heading: "When to use this procedure", text: use },
        { heading: "Responsibilities", text: contexts[categoryId][2] },
        { heading: "Before you begin", text: preparation },
        { heading: "Procedure", steps: steps.split("~") },
        { heading: "What happens next", text: outcome },
        {
          heading: "Escalation",
          text: `If there is no response or the responsible person is involved, contact the ${category.owner} Lead or an uninvolved Executive delegate. Escalate immediate safety or security risks straight away; do not wait for routine processing.`,
        },
        {
          heading: "Records",
          text: `${records} Retain under the approved records schedule and any active hold. Share only with authorised handlers.`,
        },
      ];
      docs.push(d);
    });
  // Additional guidance belongs only to the documents where it changes a decision.
  const additions = {
    "Artificial Intelligence Acceptable Use Policy": {
      heading: "Examples of use",
      items: [
        "Permitted without company data: ask a public service to suggest headings for a fictional meeting agenda, then review the result.",
        "Approval required: summarise an internal project report in an organisation-approved service only if that service is approved for the report’s classification and purpose.",
        "Not permitted: upload employee performance records to a public chatbot or accept an AI-generated adverse employment recommendation without an accountable human decision."
      ]
    },
    "Data Backup Policy": {
      heading: "Restore verification",
      text: "A successful backup job is not proof of recoverability. During a restore test, the service owner checks that files can be opened, key application functions work and the recovered point meets the agreed business objective. Keep the test evidence, elapsed recovery time and any gaps with the service continuity plan."
    },
    "Financial Delegations": {
      heading: "Acting arrangements",
      text: "An acting delegation must be approved by Executive and recorded by Finance before it is used. It identifies the acting role, permitted decision types, limit and start and end dates. Absence of an approver is not permission to self-approve; refer the commitment to another authorised independent delegate."
    },
    "Working from Home / Remote Work Policy": {
      heading: "Changes to the arrangement",
      text: "Notify the manager before changing the approved work location or regular hours. A move interstate or overseas requires People and Culture, ICT and Risk review before work begins because access, insurance and employment arrangements may be affected. Short-term flexibility does not authorise a permanent location change."
    },
    "Intellectual Property Policy": {
      heading: "Software and source materials",
      items: [
        "Keep a dependency and licence record for third-party software delivered with a project, including any distribution conditions.",
        "A public repository is an external release. Obtain the same review required for publication before pushing company source code to it.",
        "Escalate uncertainty about ownership or licence compatibility to Risk for specialist advice before release."
      ]
    }
  };
  Object.entries(additions).forEach(([title, section]) => {
    const doc = docs.find(d => d.title === title);
    doc.sections.splice(doc.sections.findIndex(s => s.heading === "Requirements") + 1, 0, section);
  });
  const remote = docs.find((d) => d.title === "Remote Access Policy");
  remote.version = "2.1";
  remote.relatedDocuments.push(
    slug("Multi-Factor Authentication Standard"),
    slug("Working from Home / Remote Work Policy"),
  );
  const ai = docs.find((d) => d.title === "Generative AI Policy");
  ai.effectiveDate = "2026-09-01";
  ai.reviewedDate = "2026-08-25";
  ai.reviewDate = "2027-09-01";
  ai.version = "2.0";
  ai.changeSummary =
    "Clarified human verification and records of material AI assistance.";
  const security = docs.find(
    (d) => d.title === "Password and Authentication Policy",
  );
  security.effectiveDate = "2026-08-15";
  security.reviewedDate = "2026-08-10";
  security.reviewDate = "2027-08-15";
  security.version = "3.2";
  security.changeSummary =
    "Clarified passphrase length, recovery and compromised account response.";
  const underReview = docs.find(
    (d) => d.title === "Bring Your Own Device Policy",
  );
  underReview.status = "Under review";
  underReview.reviewDate = "2026-09-30";
  underReview.statusNote =
    "The published requirements remain in force while ICT reviews device enrolment arrangements. Send feedback to the ICT Service Desk.";
  const draft = structuredClone(
    docs.find((d) => d.title === "AI Governance Policy"),
  );
  draft.id = "AI-DRAFT-002";
  draft.slug = "ai-governance-policy-draft";
  draft.title = "AI Governance Policy — proposed revision";
  draft.status = "Draft";
  draft.version = "2.0-draft";
  draft.effectiveDate = null;
  draft.reviewDate = "2026-10-01";
  draft.approvedBy = "Not yet approved";
  draft.statusNote =
    "Consultation copy only. Do not use this version as an approved requirement; use the current AI Governance Policy.";
  draft.relatedDocuments.unshift("ai-governance-policy");
  draft.sections
    .find((s) => s.heading === "Requirements")
    .items.push(
      "Proposed: owners would submit a quarterly evaluation summary for high-impact AI use cases to Executive. This addition is not yet in force.",
    );
  draft.changeSummary =
    "Proposed quarterly evaluation reporting, open for consultation.";
  docs.push(draft);
  const archived = structuredClone(remote);
  archived.id = "TECHNOLOGY-ARCHIVE-001";
  archived.slug = "remote-access-policy-superseded";
  archived.title = "Remote Access Policy — archived version";
  archived.version = "1.0";
  archived.status = "Superseded";
  archived.effectiveDate = "2025-07-01";
  archived.reviewedDate = "2025-06-20";
  archived.reviewDate = null;
  archived.statusNote =
    "Archived on 1 July 2026. Use the current Remote Access Policy for work instructions.";
  archived.relatedDocuments.unshift(remote.slug);
  archived.sections.find((s) => s.heading === "Requirements").items = [
    "Use the company-approved remote connection and a company-managed device.",
    "Obtain manager approval before ICT enables remote access.",
    "Report access problems to ICT and retain the access approval.",
  ];
  archived.changeSummary =
    "Replaced by version 2.1 with explicit MFA and quarterly owner review requirements.";
  docs.push(archived);
  window.NORTHSTAR_DOCUMENTS = docs;
})();
