"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const templates = {
  "College ERP": [8,6,5,4,4,8,20,35,55,70,85,90,80,75,82,95,100,88,65,45,30,20,14,10],
  "Food delivery": [12,8,5,4,5,10,18,25,30,35,40,45,55,65,60,58,70,85,100,95,80,65,40,22],
  "Steady workload": Array(24).fill(40)
};
const initial = { users: 200, storageGb: 100, dataOutGb: 50, osControlNeeded: false, dataMustStayOnCampus: false };

function money(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
}

export default function Home() {
  const [form, setForm] = useState(initial);
  const [template, setTemplate] = useState("College ERP");
  const [traffic, setTraffic] = useState(templates["College ERP"]);
  const [result, setResult] = useState(null);
  const [scenarioName, setScenarioName] = useState("My CloudWise Scenario");
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState([]);
  const [selected, setSelected] = useState([]);

  const chartData = useMemo(() => result?.simulator.hours.map((h) => ({
    hour: `${h.hour}:00`, needed: h.needed, available: h.available
  })) || [], [result]);

  function update(key, value) { setForm((old) => ({ ...old, [key]: value })); }

  async function calculate() {
    setStatus("Calculating...");
    try {
      const res = await fetch("/api/estimate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, traffic })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Calculation failed");
      setResult(data);
      setStatus("Estimate calculated successfully.");
    } catch (e) { setStatus(e.message); }
  }

  async function saveScenario() {
    if (!result) return setStatus("Calculate an estimate before saving.");
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: scenarioName, workload: { ...form, traffic }, result })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save. Check database setup.");
      setStatus(`Scenario saved. Share URL: ${location.origin}/scenario/${data.id}`);
      loadScenarios();
    } catch (e) { setStatus(e.message); }
  }

  async function loadScenarios() {
    try {
      const res = await fetch("/api/scenarios");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSaved(data.scenarios || []);
    } catch (e) { setStatus(e.message); }
  }

  async function compareScenarios() {
    if (selected.length !== 2) return setStatus("Select exactly two saved scenarios to compare.");
    const res = await fetch(`/api/scenarios/compare?ids=${selected.join(",")}`);
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Comparison failed");
    setStatus(`Comparison: ${data.scenarios[0].name} = ${money(data.scenarios[0].result.comparison[0].total)} | ${data.scenarios[1].name} = ${money(data.scenarios[1].result.comparison[0].total)} (cheapest option in each scenario).`);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brandIcon">☁</span> CloudWise</a>
        <nav><a href="#calculator">Calculator</a><a href="#simulator">Simulator</a><a href="/how-we-decide">How we decide</a></nav>
        <span className="pill">ABES Cloud Hackathon 2026</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">SMART CLOUD COST ADVISOR</p>
          <h1>Make smarter<br/><span>cloud decisions.</span></h1>
          <p className="heroText">Estimate your monthly cloud spend, choose the right service model and understand how elastic scaling responds to traffic.</p>
          <a className="primaryLink" href="#calculator">Start your estimate ↓</a>
        </div>
        <div className="heroCard">
          <div className="cloudOrb">☁</div>
          <p className="muted">CLOUD COST INTELLIGENCE</p>
          <div className="heroMetric"><strong>24h</strong><span>traffic simulation</span></div>
          <div className="heroMetric"><strong>5</strong><span>cloud pricing choices</span></div>
          <div className="heroMetric"><strong>70%</strong><span>target utilisation</span></div>
        </div>
      </section>

      <section id="calculator" className="section">
        <div className="sectionHeading"><div><p className="eyebrow">01 / WORKLOAD INPUT</p><h2>Describe your workload</h2></div><span className="muted">All fields use the hackathon rate card</span></div>
        <div className="panel formGrid">
          <label>Number of users<input type="number" min="1" value={form.users} onChange={(e) => update("users", e.target.value)}/></label>
          <label>Storage (GB)<input type="number" min="0" value={form.storageGb} onChange={(e) => update("storageGb", e.target.value)}/></label>
          <label>Data transfer out (GB/month)<input type="number" min="0" value={form.dataOutGb} onChange={(e) => update("dataOutGb", e.target.value)}/></label>
          <label>Traffic template<select value={template} onChange={(e) => { setTemplate(e.target.value); setTraffic(templates[e.target.value]); }}><option>College ERP</option><option>Food delivery</option><option>Steady workload</option></select></label>
          <label className="check"><input type="checkbox" checked={form.osControlNeeded} onChange={(e) => update("osControlNeeded", e.target.checked)}/> I need OS-level control</label>
          <label className="check"><input type="checkbox" checked={form.dataMustStayOnCampus} onChange={(e) => update("dataMustStayOnCampus", e.target.checked)}/> Data must stay on campus</label>
          <div className="trafficEditor">
            <div className="labelRow"><strong>24-hour traffic curve</strong><span>Requests per second (RPS)</span></div>
            <div className="trafficGrid">{traffic.map((v, i) => <label key={i}>{i}<input aria-label={`Traffic hour ${i}`} type="number" min="0" value={v} onChange={(e) => setTraffic((old) => old.map((n, idx) => idx === i ? Number(e.target.value) : n))}/></label>)}</div>
          </div>
          <button className="primaryButton" onClick={calculate}>Calculate cloud estimate →</button>
          <p className="status">{status}</p>
        </div>
      </section>

      {result && <>
        <section className="section">
          <div className="sectionHeading"><div><p className="eyebrow">02 / RECOMMENDATION</p><h2>Your cloud strategy</h2></div></div>
          <div className="recommendGrid">
            <article className="recommendCard"><span className="tag">SERVICE MODEL</span><h3>{result.recommendation.serviceModel}</h3><p>{result.recommendation.serviceReason}</p></article>
            <article className="recommendCard"><span className="tag">DEPLOYMENT MODEL</span><h3>{result.recommendation.deploymentModel}</h3><p>{result.recommendation.deploymentReason}</p></article>
          </div>
        </section>

        <section className="section">
          <div className="sectionHeading"><div><p className="eyebrow">03 / MONTHLY COST</p><h2>Cost comparison</h2></div><span className="muted">30-day month · INR</span></div>
          <div className="tableWrap panel"><table><thead><tr><th>Option</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total / month</th></tr></thead>
            <tbody>{result.comparison.map((r) => <tr key={r.model}><td>{r.model}</td><td>{money(r.compute)}</td><td>{money(r.storage)}</td><td>{money(r.transfer)}</td><td className="total">{money(r.total)}</td></tr>)}</tbody></table></div>
          <p className="note">Reserved IaaS is calculated with a 40% compute discount and 720 billed hours. On-premise monthly cost includes one-time server cost spread over 36 months plus upkeep.</p>
        </section>

        <section id="simulator" className="section">
          <div className="sectionHeading"><div><p className="eyebrow">04 / ELASTICITY SIMULATOR</p><h2>Scale with demand</h2></div><span className="muted">IaaS Small · 100 RPS capacity</span></div>
          <div className="statsGrid">
            <div className="stat"><span>Peak instances</span><strong>{result.simulator.peakInstances}</strong></div>
            <div className="stat"><span>Fixed provisioning waste</span><strong>{result.simulator.wastePercent}%</strong></div>
            <div className="stat"><span>Estimated monthly saving</span><strong>{money(result.simulator.moneySavedMonthly)}</strong></div>
            <div className="stat"><span>SLA breach hours</span><strong>{result.simulator.slaBreaches.length}</strong></div>
          </div>
          <div className="panel chartPanel"><h3>Instances needed vs available after 1-hour delay</h3><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e8edf4"/><XAxis dataKey="hour" tick={{fontSize:10}} interval={2}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="needed" fill="#2764d8" name="Instances needed"/><Bar dataKey="available" fill="#19a88a" name="Instances available"/></BarChart></ResponsiveContainer></div></div>
          <div className="panel"><h3>SLA breach details</h3>{result.simulator.slaBreaches.length ? <ul>{result.simulator.slaBreaches.map((b) => <li key={b.hour}>Hour {b.hour}:00 — need {b.needed}, available {b.available}</li>)}</ul> : <p className="muted">No SLA breach hours for this traffic curve.</p>}</div>
        </section>

        <section className="section">
          <div className="sectionHeading"><div><p className="eyebrow">05 / SAVE & COMPARE</p><h2>Scenario workspace</h2></div></div>
          <div className="panel savePanel"><label>Scenario name<input value={scenarioName} onChange={(e) => setScenarioName(e.target.value)}/></label><button className="primaryButton" onClick={saveScenario}>Save scenario to database</button><button className="secondaryButton" onClick={loadScenarios}>Load saved scenarios</button>
            {saved.map((s) => <label className="savedRow" key={s.id}><input type="checkbox" checked={selected.includes(s.id)} onChange={(e) => setSelected((old) => e.target.checked ? [...old, s.id].slice(-2) : old.filter((id) => id !== s.id))}/>{s.name} <small>#{s.id}</small></label>)}
            <button className="secondaryButton" onClick={compareScenarios}>Compare selected two</button>
          </div>
        </section>
      </>}
      <footer>CloudWise · Fundamental Cloud Computing (25VA302) · ABES Engineering College</footer>
    </main>
  );
}
