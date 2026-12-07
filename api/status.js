let statusRequests = 0;
const memLogs = [];

export default function handler(req, res) {
  statusRequests += 1;
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    online: true,
    gateway: 'ALIGHT MOTION PREMIUM API',
    latencyMs: null,
    activeUsers: null,
    totalVisits: null,
    statusChecks: statusRequests,
    logs: memLogs.slice(-20)
  });
}
