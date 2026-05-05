import { eq, gte, lte, and, desc } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { orders, dailyReports } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';
import { getSessionStart, setSessionStart } from '../../utils/sessionState.js';

const buildSummaryData = (todaysOrders) => {
  const activeOrders = todaysOrders.filter(
    o => o.status === 'received' || o.status === 'preparing'
  );
  const completedOrders = todaysOrders.filter(
    o => o.status === 'completed' || o.status === 'collected'
  );
  const cancelledOrders = todaysOrders.filter(
    o => o.status === 'cancelled'
  );
  const cardOrders = completedOrders.filter(
    o => o.paymentMethod === 'card'
  );
  const counterOrders = completedOrders.filter(
    o => o.paymentMethod === 'counter'
  );
  const cardRevenue = cardOrders
    .reduce((sum, o) => sum + parseFloat(o.totalAmount), 0)
    .toFixed(2);
  const counterRevenue = counterOrders
    .reduce((sum, o) => sum + parseFloat(o.totalAmount), 0)
    .toFixed(2);
  const totalRevenue = completedOrders
    .reduce((sum, o) => sum + parseFloat(o.totalAmount), 0)
    .toFixed(2);
  const ordersWithTime = completedOrders.filter(
    o => o.completionTimeSeconds !== null
      && o.completionTimeSeconds !== undefined
  );
  const avgCompletionSeconds = ordersWithTime.length > 0
    ? Math.round(
        ordersWithTime.reduce((sum, o) => sum + o.completionTimeSeconds, 0)
        / ordersWithTime.length
      )
    : null;
  const formatTime = (secs) => {
    if (!secs) return null;
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };
  return {
    activeOrders,
    completedOrders,
    cancelledOrders,
    cardOrders,
    counterOrders,
    cardRevenue,
    counterRevenue,
    totalRevenue,
    avgCompletionSeconds,
    avgCompletionTime: formatTime(avgCompletionSeconds),
  };
};

export const getDaySummary = async (req, res) => {
  try {
    const sessionStart = getSessionStart();

    const todaysOrders = await db.select().from(orders)
      .where(gte(orders.createdAt, sessionStart));

    const {
      activeOrders, completedOrders, cancelledOrders,
      cardOrders, counterOrders,
      cardRevenue, counterRevenue, totalRevenue,
      avgCompletionSeconds, avgCompletionTime,
    } = buildSummaryData(todaysOrders);

    return successResponse(res, {
      date: new Date().toISOString().split('T')[0],
      sessionStart: sessionStart.toISOString(),
      totalOrders: todaysOrders.length,
      completedOrders: completedOrders.length,
      cancelledOrders: cancelledOrders.length,
      activeOrders: activeOrders.length,
      cardOrders: cardOrders.length,
      counterOrders: counterOrders.length,
      cardRevenue,
      counterRevenue,
      totalRevenue,
      avgCompletionSeconds,
      avgCompletionTime,
      hasActiveOrders: activeOrders.length > 0,
      activeOrderRefs: activeOrders.map(o => o.orderReference),
    });
  } catch (err) {
    console.error(err);
    return errorResponse(res, 'Server error', 500);
  }
};

export const closeDay = async (req, res) => {
  try {
    const sessionStart = getSessionStart();
    const reportDate = new Date().toISOString().split('T')[0];

    const todaysOrders = await db.select().from(orders)
      .where(gte(orders.createdAt, sessionStart));

    const {
      completedOrders, cancelledOrders,
      cardOrders, counterOrders,
      cardRevenue, counterRevenue, totalRevenue,
      avgCompletionSeconds,
    } = buildSummaryData(todaysOrders);

    const existing = await db.select().from(dailyReports)
      .where(eq(dailyReports.reportDate, reportDate));

    const reportData = {
      totalOrders: todaysOrders.length,
      cardOrders: cardOrders.length,
      counterOrders: counterOrders.length,
      cancelledOrders: cancelledOrders.length,
      cardRevenue,
      counterRevenue,
      totalRevenue,
      avgCompletionSeconds,
      closedBy: req.user.id,
      closedAt: new Date(),
      notes: req.body.notes || null,
    };

    if (existing.length > 0) {
      await db.update(dailyReports)
        .set(reportData)
        .where(eq(dailyReports.reportDate, reportDate));
    } else {
      await db.insert(dailyReports).values({
        reportDate,
        ...reportData,
      });
    }

    const closeTime = new Date();
    setSessionStart(closeTime);

    return successResponse(res, {
      message: 'Day closed successfully',
      reportDate,
      totalRevenue,
      totalOrders: todaysOrders.length,
      newSessionStart: closeTime.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return errorResponse(res, 'Server error', 500);
  }
};

export const getAllReports = async (req, res) => {
  try {
    const reports = await db.select().from(dailyReports)
      .orderBy(desc(dailyReports.reportDate));
    return successResponse(res, reports);
  } catch {
    return errorResponse(res, 'Server error', 500);
  }
};

export const getReportByDate = async (req, res) => {
  try {
    const [report] = await db.select().from(dailyReports)
      .where(eq(dailyReports.reportDate, req.params.date));
    if (!report) return errorResponse(res, 'Report not found', 404);
    return successResponse(res, report);
  } catch {
    return errorResponse(res, 'Server error', 500);
  }
};