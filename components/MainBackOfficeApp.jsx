"use client";

import { useMemo, useState } from "react";

const NAV = [
  "Triage",
  "Cases",
  "Orders",
  "Substitutions",
  "Refunds",
  "Deliveries",
  "Campaigns",
  "Analytics",
  "Customers"
];

const triageCards = [
  { label: "Overdue orders", value: 19, note: "Need action today", tone: "danger" },
  { label: "Waiting on stock", value: 14, note: "Most frequent blocker", tone: "warning" },
  { label: "Refunds pending", value: 8, note: "Across ERP + payments", tone: "warning" },
  { label: "Courier exceptions", value: 5, note: "Likely customer contact needed", tone: "neutral" },
];

const cases = [
  {
    id: "CASE-1042",
    customer: "Kadi Tamm",
    issue: "Out of stock",
    order: "#100482",
    reason: "1 line unavailable, group 2 restock uncertain",
    nextAction: "Offer substitute",
    sla: "Overdue 1 day",
    priority: "High"
  },
  {
    id: "CASE-1039",
    customer: "Laura Mägi",
    issue: "Cancellation vs picking",
    order: "#100481",
    reason: "Package already packed, courier callback needed",
    nextAction: "Stop shipment",
    sla: "Urgent",
    priority: "High"
  },
  {
    id: "CASE-1034",
    customer: "Emma Laine",
    issue: "Refund pending",
    order: "#100471",
    reason: "Waiting for accountant confirmation",
    nextAction: "Push refund",
    sla: "2 days open",
    priority: "Medium"
  },
  {
    id: "CASE-1030",
    customer: "Helen Saar",
    issue: "Missing gift item",
    order: "#100465",
    reason: "Gift campaign active, gift SKU unavailable",
    nextAction: "Send campaign apology",
    sla: "Customer contacted today",
    priority: "Medium"
  }
];

const orders = [
  {
    id: "#100482",
    customer: "Kadi Tamm",
    state: "Stuck",
    delayReason: "Stock issue",
    stockLocation: "Supplier / backorder",
    courier: "Not handed over",
    refund: "Not started",
    vip: true,
    action: "Offer substitute or voucher"
  },
  {
    id: "#100481",
    customer: "Laura Mägi",
    state: "Packed",
    delayReason: "Cancellation race",
    stockLocation: "Packed at warehouse",
    courier: "Courier booked",
    refund: "Pending cancellation",
    vip: false,
    action: "Pause courier handoff"
  },
  {
    id: "#100471",
    customer: "Emma Laine",
    state: "Refund hold",
    delayReason: "Manual refund flow",
    stockLocation: "Order already adjusted",
    courier: "N/A",
    refund: "Awaiting payment provider",
    vip: true,
    action: "Confirm refund push"
  }
];

const substitutions = [
  {
    sku: "MA-SKIN-104",
    original: "Hydrating Serum 30ml",
    problem: "Out of stock",
    options: [
      "Same brand serum 30ml — €19.90",
      "Similar effect serum — €18.50",
      "Upgrade substitute with no surcharge — €22.00"
    ],
    message: "We can send a similar hydration serum immediately, keep the order open for restock, or refund this line."
  },
  {
    sku: "MA-MASK-210",
    original: "Repair Hair Mask",
    problem: "Slow restock",
    options: [
      "Same brand mask smaller size — €11.90",
      "Alternative repair mask — €12.50",
      "Voucher + backorder option"
    ],
    message: "This item is delayed. We can offer a close alternative, wait for restock, or remove it and refund."
  }
];

const refunds = [
  {
    id: "REF-202",
    customer: "Emma Laine",
    order: "#100471",
    type: "Partial refund",
    status: "Awaiting accountant",
    step: "ERP adjusted, payment not completed",
    amount: "€39.50"
  },
  {
    id: "REF-198",
    customer: "Karin Aalto",
    order: "#100450",
    type: "Return refund",
    status: "Ready to confirm",
    step: "Return received, lines prepared",
    amount: "€18.00"
  }
];

const deliveries = [
  {
    order: "#100463",
    customer: "Marta Kivi",
    issue: "Wrong phone number",
    courier: "DPD",
    status: "Exception",
    next: "Send correction request"
  },
  {
    order: "#100459",
    customer: "Ville Laine",
    issue: "No delivery update",
    courier: "Omniva",
    status: "In transit too long",
    next: "Contact courier + notify customer"
  }
];

const campaigns = [
  {
    name: "Free gift over €25",
    status: "Active",
    risk: "Gift SKU low stock",
    affected: 7,
    response: "Pre-drafted apology + replacement gift"
  },
  {
    name: "Weekend skincare bonus",
    status: "Scheduled",
    risk: "No issue detected",
    affected: 0,
    response: "Ready"
  }
];

const analytics = [
  { type: "Stock issue", share: "78%", insight: "Main driver of manual work" },
  { type: "Refund handling", share: "9%", insight: "High effort per case" },
  { type: "Delivery failure", share: "7%", insight: "Mostly bad contact data" },
  { type: "Campaign / gift", share: "4%", insight: "Needs better campaign visibility" },
  { type: "Warranty / complaint", share: "2%", insight: "Case-by-case judgement" }
];

const customers = [
  {
    name: "Kadi Tamm",
    tier: "Gold",
    ltv: "€1,240",
    history: "2 prior stock issues, always accepts mobile substitute offers",
    preference: "SMS first",
    guidance: "Offer premium substitute or goodwill voucher"
  },
  {
    name: "Emma Laine",
    tier: "Gold",
    ltv: "€980",
    history: "Recent refund, no prior complaints",
    preference: "Email",
    guidance: "Fast refund confirmation matters most"
  },
  {
    name: "Laura Mägi",
    tier: "Standard",
    ltv: "€210",
    history: "First support case",
    preference: "Phone if delivery issue",
    guidance: "Clarify cancellation and timing"
  }
];

function Badge({ children, tone = "neutral" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function SectionCard({ title, subtitle, children, right }) {
  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h3>{title}</h3>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {right}
      </div>
      <div className="card-body">{children}</div>
    </section>
  );
}

export default function MainBackOfficeApp() {
  const [active, setActive] = useState("Triage");
  const [query, setQuery] = useState("");

  const filteredCases = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return cases;
    return cases.filter((c) =>
      [c.id, c.customer, c.issue, c.reason, c.nextAction].join(" ").toLowerCase().includes(q)
    );
  }, [query]);

  const filteredOrders = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return orders;
    return orders.filter((o) =>
      [o.id, o.customer, o.delayReason, o.action].join(" ").toLowerCase().includes(q)
    );
  }, [query]);

  const renderPage = () => {
    switch (active) {
      case "Triage":
        return (
          <div className="page-stack">
            <div className="kpi-grid">
              {triageCards.map((item) => (
                <div key={item.label} className="kpi-card">
                  <div className="kpi-label">{item.label}</div>
                  <div className="kpi-value">{item.value}</div>
                  <div className={`kpi-note kpi-${item.tone}`}>{item.note}</div>
                </div>
              ))}
            </div>
            <div className="split-grid">
              <SectionCard title="Today’s priority queue" subtitle="What needs attention before customers contact support">
                <div className="list-stack">
                  {filteredCases.map((item) => (
                    <button key={item.id} className="list-item" onClick={() => setActive("Cases")}>
                      <div className="list-top">
                        <strong>{item.id}</strong>
                        <Badge tone={item.priority === "High" ? "danger" : "warning"}>{item.priority}</Badge>
                      </div>
                      <div className="list-title">{item.customer} — {item.issue}</div>
                      <div className="list-meta">{item.reason}</div>
                      <div className="list-action">Next: {item.nextAction}</div>
                    </button>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="What support should see first" subtitle="Single-screen context for the morning routine">
                <div className="bullet-box">
                  <div>Overdue and stuck orders highlighted in red</div>
                  <div>Reason for delay attached to each order</div>
                  <div>Stock location visible without ERP clicking</div>
                  <div>Customer value and history visible in-line</div>
                  <div>Recommended next action for each case</div>
                </div>
              </SectionCard>
            </div>
          </div>
        );
      case "Cases":
        return (
          <SectionCard title="Case inbox" subtitle="Support queue grouped by issue, not just raw orders">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Case</th><th>Customer</th><th>Issue</th><th>Reason</th><th>Next action</th><th>SLA</th></tr>
                </thead>
                <tbody>
                  {filteredCases.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.customer}</td>
                      <td>{item.issue}</td>
                      <td>{item.reason}</td>
                      <td>{item.nextAction}</td>
                      <td>{item.sla}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        );
      case "Orders":
        return (
          <SectionCard title="Orders with attached delay reasons" subtitle="Replace line-by-line ERP clicking with clear operational context">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Order</th><th>Customer</th><th>State</th><th>Delay reason</th><th>Stock location</th><th>Courier</th><th>Refund</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {filteredOrders.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.customer} {item.vip ? <Badge tone="success">VIP</Badge> : null}</td>
                      <td>{item.state}</td>
                      <td>{item.delayReason}</td>
                      <td>{item.stockLocation}</td>
                      <td>{item.courier}</td>
                      <td>{item.refund}</td>
                      <td>{item.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        );
      case "Substitutions":
        return (
          <div className="page-stack">
            {substitutions.map((item) => (
              <SectionCard key={item.sku} title={item.original} subtitle={`${item.sku} · ${item.problem}`}>
                <div className="sub-grid">
                  <div>
                    <h4>Suggested alternatives</h4>
                    <ul className="plain-list">
                      {item.options.map((opt) => <li key={opt}>{opt}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4>Customer message draft</h4>
                    <div className="message-box">{item.message}</div>
                  </div>
                </div>
              </SectionCard>
            ))}
          </div>
        );
      case "Refunds":
        return (
          <SectionCard title="Refund console" subtitle="One support-facing place to confirm partial refunds, returns, and status">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Refund</th><th>Customer</th><th>Order</th><th>Type</th><th>Status</th><th>Current step</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  {refunds.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.customer}</td>
                      <td>{item.order}</td>
                      <td>{item.type}</td>
                      <td>{item.status}</td>
                      <td>{item.step}</td>
                      <td>{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="inline-note">Prototype intent: support clicks once here, while the real system would coordinate ERP, Magento, and payment steps in the background.</div>
          </SectionCard>
        );
      case "Deliveries":
        return (
          <SectionCard title="Delivery exceptions" subtitle="Bring courier problems into the support view before the customer asks">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Order</th><th>Customer</th><th>Issue</th><th>Courier</th><th>Status</th><th>Next step</th></tr>
                </thead>
                <tbody>
                  {deliveries.map((item) => (
                    <tr key={item.order}>
                      <td>{item.order}</td>
                      <td>{item.customer}</td>
                      <td>{item.issue}</td>
                      <td>{item.courier}</td>
                      <td>{item.status}</td>
                      <td>{item.next}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        );
      case "Campaigns":
        return (
          <SectionCard title="Campaign and gift context" subtitle="Let support see current promotions and risks without digging through tools">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Campaign</th><th>Status</th><th>Risk</th><th>Affected orders</th><th>Prepared response</th></tr>
                </thead>
                <tbody>
                  {campaigns.map((item) => (
                    <tr key={item.name}>
                      <td>{item.name}</td>
                      <td>{item.status}</td>
                      <td>{item.risk}</td>
                      <td>{item.affected}</td>
                      <td>{item.response}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        );
      case "Analytics":
        return (
          <SectionCard title="Complaint analytics" subtitle="Turn inbound issues into visible patterns instead of relying on memory">
            <div className="analytics-grid">
              {analytics.map((item) => (
                <div key={item.type} className="analytics-card">
                  <div className="analytics-type">{item.type}</div>
                  <div className="analytics-share">{item.share}</div>
                  <div className="analytics-insight">{item.insight}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        );
      case "Customers":
        return (
          <SectionCard title="Customer context" subtitle="Support-facing 360 view with value, history, and service guidance">
            <div className="customer-grid">
              {customers.map((item) => (
                <div key={item.name} className="customer-card">
                  <div className="customer-top">
                    <h4>{item.name}</h4>
                    <Badge tone={item.tier === "Gold" ? "success" : "neutral"}>{item.tier}</Badge>
                  </div>
                  <div className="customer-meta">Lifetime value: {item.ltv}</div>
                  <div className="customer-meta">History: {item.history}</div>
                  <div className="customer-meta">Preferred channel: {item.preference}</div>
                  <div className="customer-guidance">Suggested handling: {item.guidance}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        );
      default:
        return null;
    }
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">G</div>
          <div>
            <div className="brand-title">Gemer CS Hub</div>
            <div className="brand-sub">Support command center</div>
          </div>
        </div>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={active === item ? "nav-item active" : "nav-item"}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <strong>Demo focus</strong>
          <p>Support-first flow: triage stuck orders, resolve stock issues, trigger substitutions, and manage refunds faster.</p>
        </div>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <h1>{active}</h1>
            <p>Designed around real support workflows: stuck orders, stock issues, refunds, delivery failures, and campaign exceptions.</p>
          </div>
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search case, customer, issue..."
          />
        </header>
        {renderPage()}
      </main>
    </div>
  );
}
