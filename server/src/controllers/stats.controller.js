// Контроллеры статистики.
const statsService = require('../services/stats.service');

async function overview(req, res) {
  res.json(await statsService.getOverview(req.user.id));
}

async function chart(req, res) {
  const days = Number(req.query.range || 30);
  res.json(await statsService.getChart(req.user.id, days));
}

async function weekdays(req, res) {
  res.json({ weekdays: await statsService.getWeekdays(req.user.id) });
}

async function heatmap(req, res) {
  res.json(await statsService.getHeatmap(req.user.id));
}

async function achievements(req, res) {
  res.json(await statsService.getAchievements(req.user.id));
}

async function exportCsv(req, res) {
  const csv = await statsService.exportCsv(req.user.id);
  const filename = `habit-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
}

module.exports = { overview, chart, weekdays, heatmap, achievements, exportCsv };
