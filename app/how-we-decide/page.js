import Link from "next/link";

export default function Rules() {
  return <main className="shell rulesPage"><Link href="/">← Back to dashboard</Link><p className="eyebrow">TRANSPARENT RECOMMENDATIONS</p><h1>How we decide</h1>
    <p className="heroText">CloudWise uses simple, visible rules based on the inputs supplied by the user. These are project rules, not a claim that one model is always best.</p>
    <div className="panel"><h2>Service model rules</h2><ul>
      <li>If OS-level control is required, recommend IaaS.</li>
      <li>If OS-level control is not required and users are 500 or more, recommend SaaS.</li>
      <li>Otherwise, recommend PaaS.</li>
    </ul><h2>Deployment model rules</h2><ul>
      <li>If data must stay on campus and OS-level control is required, recommend Private.</li>
      <li>If data must stay on campus without OS-level control, recommend Hybrid.</li>
      <li>Otherwise, recommend Public.</li>
    </ul><h2>Scaling and pricing</h2><ul>
      <li>Required instances = ceiling(RPS ÷ (capacity × 70%)), minimum one instance.</li>
      <li>New capacity requested in one hour becomes available in the next hour.</li>
      <li>Reserved IaaS receives 40% off compute and is charged for all 720 hours.</li>
      <li>Storage = ₹2 per GB-month; data transfer out = ₹5 per GB.</li>
      <li>On-premise monthly equivalent = ₹2,40,000 ÷ 36 + ₹3,000 upkeep.</li>
    </ul></div>
  </main>;
}
