// All hackathon-provided values are kept in this single configuration file.
export const CLOUD = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  monthHours: 720,
  monthDays: 30,
  rates: {
    small: { label: "IaaS VM Small", hourly: 4, capacity: 100 },
    medium: { label: "IaaS VM Medium", hourly: 8, capacity: 200 },
    large: { label: "IaaS VM Large", hourly: 16, capacity: 400 },
    paas: { label: "PaaS app instance", hourly: 6, capacity: 150 },
    saasPerUser: 150,
    storagePerGb: 2,
    transferPerGb: 5,
    reservedDiscount: 0.40,
    onPremiseCapital: 240000,
    onPremiseMonths: 36,
    onPremiseMonthlyUpkeep: 3000
  }
};

export const TRAFFIC_TEMPLATES = {
  "College ERP": [8,6,5,4,4,8,20,35,55,70,85,90,80,75,82,95,100,88,65,45,30,20,14,10],
  "Food delivery": [12,8,5,4,5,10,18,25,30,35,40,45,55,65,60,58,70,85,100,95,80,65,40,22],
  "Steady workload": Array(24).fill(40)
};
