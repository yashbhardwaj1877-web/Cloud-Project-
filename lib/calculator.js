import { CLOUD } from "../config/cloudRates.js";

const ceilDiv = (a, b) => Math.ceil(a / b);
const money = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function instanceCount(rps, capacity) {
  return Math.max(CLOUD.minimumInstances,
    ceilDiv(Math.max(0, Number(rps) || 0), capacity * CLOUD.targetUtilisation));
}

function recommend(workload) {
  let serviceModel = "IaaS";
  let serviceReason = "IaaS provides control over the operating system and infrastructure.";
  if (!workload.osControlNeeded) {
    serviceModel = workload.users >= 500 ? "SaaS" : "PaaS";
    serviceReason = serviceModel === "SaaS"
      ? "SaaS is recommended for a large user group when OS-level control is not required."
      : "PaaS reduces infrastructure management when OS-level control is not required.";
  }
  let deploymentModel = "Public";
  let deploymentReason = "No campus-only data requirement was specified.";
  if (workload.dataMustStayOnCampus && workload.osControlNeeded) {
    deploymentModel = "Private";
    deploymentReason = "Campus data residency and OS-level control point toward a private deployment.";
  } else if (workload.dataMustStayOnCampus) {
    deploymentModel = "Hybrid";
    deploymentReason = "Keep sensitive data on campus while using cloud services for other workloads.";
  }
  return { serviceModel, serviceReason, deploymentModel, deploymentReason };
}

function estimate(workload) {
  const traffic = workload.traffic;
  const storage = Math.max(0, Number(workload.storageGb) || 0);
  const transfer = Math.max(0, Number(workload.dataOutGb) || 0);
  const users = Math.max(1, Number(workload.users) || 1);
  const peak = Math.max(...traffic);
  const storageCost = storage * CLOUD.rates.storagePerGb;
  const transferCost = transfer * CLOUD.rates.transferPerGb;

  const vmOptions = ["small", "medium", "large"].map((key) => {
    const rate = CLOUD.rates[key];
    const fixedInstances = instanceCount(peak, rate.capacity);
    const fixedCompute = fixedInstances * rate.hourly * CLOUD.monthHours;
    const reservedCompute = fixedCompute * (1 - CLOUD.rates.reservedDiscount);
    const hourlyInstances = traffic.map((rps) => instanceCount(rps, rate.capacity));
    const elasticCompute = hourlyInstances.reduce((sum, count) => sum + count * rate.hourly, 0) * 30;
    return {
      name: rate.label,
      capacity: rate.capacity,
      hourlyRate: rate.hourly,
      fixedInstances,
      fixedCompute: money(fixedCompute),
      reservedCompute: money(reservedCompute),
      elasticCompute: money(elasticCompute),
      onDemandTotal: money(fixedCompute + storageCost + transferCost),
      reservedTotal: money(reservedCompute + storageCost + transferCost),
      elasticTotal: money(elasticCompute + storageCost + transferCost)
    };
  });

  const paasCounts = traffic.map((rps) => instanceCount(rps, CLOUD.rates.paas.capacity));
  const paasPeakInstances = instanceCount(peak, CLOUD.rates.paas.capacity);
  const paasCompute = paasPeakInstances * CLOUD.rates.paas.hourly * CLOUD.monthHours;
  const paasElasticCompute = paasCounts.reduce((sum, n) => sum + n * CLOUD.rates.paas.hourly, 0) * 30;
  const paas = {
    name: "PaaS app instance",
    capacity: CLOUD.rates.paas.capacity,
    hourlyRate: CLOUD.rates.paas.hourly,
    fixedInstances: paasPeakInstances,
    fixedCompute: money(paasCompute),
    elasticCompute: money(paasElasticCompute),
    total: money(paasCompute + storageCost + transferCost),
    elasticTotal: money(paasElasticCompute + storageCost + transferCost)
  };
  const saasTotal = money(users * CLOUD.rates.saasPerUser + storageCost + transferCost);
  const onPremiseTotal = money(CLOUD.rates.onPremiseCapital / CLOUD.rates.onPremiseMonths
    + CLOUD.rates.onPremiseMonthlyUpkeep + storageCost + transferCost);

  const comparison = [
    { model: "IaaS Small (on-demand)", compute: vmOptions[0].fixedCompute, storage: storageCost, transfer: transferCost, total: vmOptions[0].onDemandTotal },
    { model: "IaaS Medium (on-demand)", compute: vmOptions[1].fixedCompute, storage: storageCost, transfer: transferCost, total: vmOptions[1].onDemandTotal },
    { model: "IaaS Large (on-demand)", compute: vmOptions[2].fixedCompute, storage: storageCost, transfer: transferCost, total: vmOptions[2].onDemandTotal },
    { model: "IaaS Small (reserved)", compute: money(vmOptions[0].reservedCompute), storage: storageCost, transfer: transferCost, total: vmOptions[0].reservedTotal },
    { model: "IaaS Medium (reserved)", compute: money(vmOptions[1].reservedCompute), storage: storageCost, transfer: transferCost, total: vmOptions[1].reservedTotal },
    { model: "IaaS Large (reserved)", compute: money(vmOptions[2].reservedCompute), storage: storageCost, transfer: transferCost, total: vmOptions[2].reservedTotal },
    { model: "PaaS", compute: money(paasCompute), storage: storageCost, transfer: transferCost, total: paas.total },
    { model: "SaaS", compute: money(users * CLOUD.rates.saasPerUser), storage: storageCost, transfer: transferCost, total: saasTotal },
    { model: "On-premise", compute: money(CLOUD.rates.onPremiseCapital / CLOUD.rates.onPremiseMonths + CLOUD.rates.onPremiseMonthlyUpkeep), storage: storageCost, transfer: transferCost, total: onPremiseTotal }
  ].sort((a, b) => a.total - b.total);

  // One-hour scale-up delay: a new instance requested in hour h is available in h+1.
  // This simulator compares requested capacity with capacity available at the start of each hour.
  const needed = traffic.map((rps) => instanceCount(rps, CLOUD.rates.small.capacity));
  const available = [];
  const breaches = [];
  let running = CLOUD.minimumInstances;
  for (let h = 0; h < 24; h++) {
    available.push(running);
    if (needed[h] > running) breaches.push({ hour: h, needed: needed[h], available: running });
    running = Math.max(CLOUD.minimumInstances, needed[h]);
  }
  const peakInstances = Math.max(...needed);
  const fixedWaste = needed.reduce((sum, n) => sum + Math.max(0, peakInstances - n), 0);
  const totalFixedSlots = peakInstances * 24;
  const wastePercent = totalFixedSlots ? money((fixedWaste / totalFixedSlots) * 100) : 0;
  const fixedDailyCost = peakInstances * CLOUD.rates.small.hourly * 24;
  const elasticDailyCost = needed.reduce((sum, n) => sum + n * CLOUD.rates.small.hourly, 0);
  const moneySaved = money(Math.max(0, (fixedDailyCost - elasticDailyCost) * 30));

  const rec = recommend(workload);
  return {
    recommendation: rec,
    peakRequestsPerSecond: peak,
    monthly: { storage: money(storageCost), transfer: money(transferCost) },
    comparison,
    vmOptions,
    paas,
    saas: { users, monthlyTotal: saasTotal },
    onPremise: { monthlyTotal: onPremiseTotal },
    simulator: {
      capacity: CLOUD.rates.small.capacity,
      hourlyRate: CLOUD.rates.small.hourly,
      hours: traffic.map((requests, hour) => ({
        hour, requests, needed: needed[hour], available: available[hour]
      })),
      peakInstances,
      fixedProvisioning: peakInstances,
      wastePercent,
      moneySavedMonthly: moneySaved,
      slaBreaches: breaches
    }
  };
}

export function validateWorkload(body) {
  const errors = [];
  if (!body || typeof body !== "object") errors.push("Request body must be a JSON object.");
  if (!Number.isFinite(Number(body?.users)) || Number(body.users) < 1) errors.push("Users must be at least 1.");
  if (!Array.isArray(body?.traffic) || body.traffic.length !== 24) errors.push("Traffic must contain exactly 24 hourly values.");
  else if (body.traffic.some((n) => !Number.isFinite(Number(n)) || Number(n) < 0)) errors.push("Traffic values must be non-negative numbers.");
  if (!Number.isFinite(Number(body?.storageGb)) || Number(body.storageGb) < 0) errors.push("Storage GB must be zero or more.");
  if (!Number.isFinite(Number(body?.dataOutGb)) || Number(body.dataOutGb) < 0) errors.push("Data-out GB must be zero or more.");
  return errors;
}

export function calculateWorkload(body) {
  const errors = validateWorkload(body);
  if (errors.length) throw new Error(errors.join(" "));
  return estimate({
    users: Number(body.users),
    traffic: body.traffic.map(Number),
    storageGb: Number(body.storageGb),
    dataOutGb: Number(body.dataOutGb),
    osControlNeeded: Boolean(body.osControlNeeded),
    dataMustStayOnCampus: Boolean(body.dataMustStayOnCampus)
  });
}
