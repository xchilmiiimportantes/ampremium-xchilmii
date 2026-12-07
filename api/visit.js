let edgeVisits = 1428;

export default function handler(req, res) {
  edgeVisits += 1;
  const liveOnline = 4 + Math.floor(Math.random() * 12);
  res.status(200).json({
    success: true,
    totalVisits: edgeVisits,
    activeUsers: edgeVisits,
    liveOnline,
    logs: [
      {
        id: `v-${Date.now()}`,
        ts: new Date().toISOString(),
        level: 'VISIT',
        message: `Pengunjung baru mengakses panel (#${edgeVisits.toLocaleString('id-ID')})`
      }
    ]
  });
}
