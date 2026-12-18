import { Router } from 'express';
import mongoose from 'mongoose';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

function parseListParam(value) {
  if (!value) return [];
  const items = Array.isArray(value) ? value : String(value).split(',');
  return items.map((item) => item.trim()).filter(Boolean);
}

function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getStartOfMondayUTC(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function formatWeekLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function roundPercent(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

/**
 * GET /api/applications/analytics
 * Computes funnel, conversion rates, referral comparison, 8-week volume, and follow-up deadlines
 * using MongoDB Aggregation Pipelines ($match, $group, $facet).
 */
router.get('/analytics', async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.userId);
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const currentWeekMonday = getStartOfMondayUTC(now);
    const eightWeeksStart = new Date(currentWeekMonday);
    eightWeeksStart.setUTCDate(eightWeeksStart.getUTCDate() - 7 * 7);

    const responseStages = ['OA / Assignment', 'Interview', 'Offer'];
    const interviewStages = ['Interview', 'Offer'];
    const activeStages = ['Saved', 'Applied', 'OA / Assignment', 'Interview'];
    const closedNegativeStages = ['Rejected', 'Ghosted'];

    const [aggregated] = await Application.aggregate([
      { $match: { userId: userObjectId } },
      {
        $addFields: {
          historyStages: {
            $ifNull: ['$stageHistory.stage', []],
          },
          isReferred: { $eq: ['$referralContact.referred', true] },
        },
      },
      {
        $addFields: {
          isAppliedPlus: {
            $or: [
              { $ne: ['$status', 'Saved'] },
              {
                $gt: [
                  {
                    $size: {
                      $filter: {
                        input: '$historyStages',
                        as: 'st',
                        cond: { $ne: ['$$st', 'Saved'] },
                      },
                    },
                  },
                  0,
                ],
              },
            ],
          },
          hasResponse: {
            $or: [
              { $in: ['$status', responseStages] },
              {
                $gt: [
                  { $size: { $setIntersection: ['$historyStages', responseStages] } },
                  0,
                ],
              },
            ],
          },
          reachedInterview: {
            $or: [
              { $in: ['$status', interviewStages] },
              {
                $gt: [
                  { $size: { $setIntersection: ['$historyStages', interviewStages] } },
                  0,
                ],
              },
            ],
          },
        },
      },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                totalApplications: { $sum: 1 },
                activePipeline: {
                  $sum: { $cond: [{ $in: ['$status', activeStages] }, 1, 0] },
                },
                appliedPlusCount: {
                  $sum: { $cond: ['$isAppliedPlus', 1, 0] },
                },
                responseCount: {
                  $sum: {
                    $cond: [{ $and: ['$isAppliedPlus', '$hasResponse'] }, 1, 0],
                  },
                },
                interviewedCount: {
                  $sum: {
                    $cond: [{ $and: ['$isAppliedPlus', '$reachedInterview'] }, 1, 0],
                  },
                },
                activeInterviewCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'Interview'] }, 1, 0] },
                },
                offerCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'Offer'] }, 1, 0] },
                },
              },
            },
          ],
          stageBreakdown: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          referralComparison: [
            { $match: { isAppliedPlus: true } },
            {
              $group: {
                _id: '$isReferred',
                total: { $sum: 1 },
                responded: {
                  $sum: { $cond: ['$hasResponse', 1, 0] },
                },
                interviews: {
                  $sum: { $cond: ['$reachedInterview', 1, 0] },
                },
                offers: {
                  $sum: { $cond: [{ $eq: ['$status', 'Offer'] }, 1, 0] },
                },
              },
            },
          ],
          weeklyVolume: [
            {
              $match: {
                appliedDate: { $gte: eightWeeksStart, $lte: now },
              },
            },
            {
              $group: {
                _id: {
                  $dateTrunc: {
                    date: '$appliedDate',
                    unit: 'week',
                    startOfWeek: 'monday',
                    timezone: 'UTC',
                  },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          followUpStats: [
            {
              $match: {
                followUpDate: { $ne: null },
                status: { $nin: closedNegativeStages },
              },
            },
            {
              $group: {
                _id: null,
                overdueCount: {
                  $sum: { $cond: [{ $lt: ['$followUpDate', now] }, 1, 0] },
                },
                upcomingCount: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $gte: ['$followUpDate', now] },
                          { $lte: ['$followUpDate', sevenDaysFromNow] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ],
        },
      },
    ]);

    const totals = aggregated?.totals?.[0] || {
      totalApplications: 0,
      activePipeline: 0,
      appliedPlusCount: 0,
      responseCount: 0,
      interviewedCount: 0,
      activeInterviewCount: 0,
      offerCount: 0,
    };

    const stageMap = new Map(
      (aggregated?.stageBreakdown || []).map((item) => [item._id, item.count])
    );
    const stageBreakdown = APPLICATION_STATUSES.map((stage) => ({
      stage,
      count: stageMap.get(stage) || 0,
    }));

    const referralMap = new Map(
      (aggregated?.referralComparison || []).map((item) => [Boolean(item._id), item])
    );
    const referredBucket = referralMap.get(true) || { total: 0, responded: 0, interviews: 0, offers: 0 };
    const nonReferredBucket = referralMap.get(false) || { total: 0, responded: 0, interviews: 0, offers: 0 };

    const weeklyMap = new Map(
      (aggregated?.weeklyVolume || []).map((item) => [
        new Date(item._id).toISOString().slice(0, 10),
        item.count,
      ])
    );
    const weeklyVolume = [];
    for (let i = 0; i < 8; i++) {
      const weekDate = new Date(eightWeeksStart);
      weekDate.setUTCDate(eightWeeksStart.getUTCDate() + i * 7);
      const key = weekDate.toISOString().slice(0, 10);
      weeklyVolume.push({
        weekStart: key,
        label: formatWeekLabel(weekDate),
        count: weeklyMap.get(key) || 0,
      });
    }

    const followUps = aggregated?.followUpStats?.[0] || {
      overdueCount: 0,
      upcomingCount: 0,
    };

    return res.json({
      summary: {
        totalApplications: totals.totalApplications,
        activePipeline: totals.activePipeline,
        appliedPlusCount: totals.appliedPlusCount,
        responseCount: totals.responseCount,
        activeInterviewCount: totals.activeInterviewCount,
        offerCount: totals.offerCount,
      },
      stageBreakdown,
      conversions: {
        applicationToResponseRate: roundPercent(totals.responseCount, totals.appliedPlusCount),
        interviewToOfferRate: roundPercent(totals.offerCount, totals.interviewedCount),
        referred: {
          total: referredBucket.total,
          responded: referredBucket.responded,
          responseRate: roundPercent(referredBucket.responded, referredBucket.total),
          interviews: referredBucket.interviews,
          offers: referredBucket.offers,
        },
        nonReferred: {
          total: nonReferredBucket.total,
          responded: nonReferredBucket.responded,
          responseRate: roundPercent(nonReferredBucket.responded, nonReferredBucket.total),
          interviews: nonReferredBucket.interviews,
          offers: nonReferredBucket.offers,
        },
      },
      weeklyVolume,
      followUps: {
        overdueCount: followUps.overdueCount,
        upcomingCount: followUps.upcomingCount,
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/applications
 */
router.post('/', async (req, res, next) => {
  try {
    const {
      company,
      roleTitle,
      jobType,
      locationType,
      compensation,
      source,
      referralContact,
      status,
      appliedDate,
      followUpDate,
      jobUrl,
      notes,
    } = req.body;

    const initialStatus = status || 'Applied';
    const initialDate = appliedDate ? new Date(appliedDate) : new Date();

    const application = await Application.create({
      userId: req.userId,
      company,
      roleTitle,
      jobType,
      locationType,
      compensation,
      source,
      referralContact: {
        name: referralContact?.name || '',
        emailOrHandle: referralContact?.emailOrHandle || '',
        referred: Boolean(referralContact?.referred),
        notes: referralContact?.notes || '',
      },
      status: initialStatus,
      appliedDate: initialDate,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      jobUrl,
      notes,
      stageHistory: [
        {
          stage: initialStatus,
          changedAt: initialDate,
        },
      ],
    });

    return res.status(201).json({ data: application });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/applications
 * Supports multi-facet filtering, search (q), sorting, and pagination.
 */
router.get('/', async (req, res, next) => {
  try {
    const {
      status,
      jobType,
      locationType,
      source,
      referredOnly,
      overdueFollowUp,
      q,
      sortBy = 'appliedDate',
      order = 'desc',
    } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const conditions = [{ userId: req.userId }];

    const statuses = parseListParam(status);
    if (statuses.length > 0) {
      conditions.push({ status: { $in: statuses } });
    }

    const jobTypes = parseListParam(jobType);
    if (jobTypes.length > 0) {
      conditions.push({ jobType: { $in: jobTypes } });
    }

    const locationTypes = parseListParam(locationType);
    if (locationTypes.length > 0) {
      conditions.push({ locationType: { $in: locationTypes } });
    }

    const sources = parseListParam(source);
    if (sources.length > 0) {
      conditions.push({ source: { $in: sources } });
    }

    if (referredOnly === 'true') {
      conditions.push({ 'referralContact.referred': true });
    } else if (referredOnly === 'false') {
      conditions.push({ 'referralContact.referred': { $ne: true } });
    }

    if (overdueFollowUp === 'true') {
      conditions.push({
        followUpDate: { $lt: new Date(), $ne: null },
        status: { $nin: ['Rejected', 'Ghosted'] },
      });
    } else if (overdueFollowUp === 'false') {
      conditions.push({
        $or: [
          { followUpDate: null },
          { followUpDate: { $exists: false } },
          { followUpDate: { $gte: new Date() } },
          { status: { $in: ['Rejected', 'Ghosted'] } },
        ],
      });
    }

    if (typeof q === 'string' && q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), 'i');
      conditions.push({
        $or: [{ company: regex }, { roleTitle: regex }],
      });
    }

    const filter = conditions.length === 1 ? conditions[0] : { $and: conditions };

    const allowedSortFields = ['appliedDate', 'followUpDate', 'company'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'appliedDate';
    const sortDirection = order === 'asc' ? 1 : -1;
    const sortObj = { [sortField]: sortDirection, _id: -1 };

    const [data, total] = await Promise.all([
      Application.find(filter)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit),
      Application.countDocuments(filter),
    ]);

    return res.json({
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/applications/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    return res.json({ data: application });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/applications/:id
 * Updates fields; appends new stage + timestamp to stageHistory when status changes.
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const editableFields = [
      'company',
      'roleTitle',
      'jobType',
      'locationType',
      'compensation',
      'source',
      'jobUrl',
      'notes',
    ];

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        application[field] = req.body[field];
      }
    }

    if (req.body.appliedDate !== undefined && req.body.appliedDate !== '') {
      application.appliedDate = new Date(req.body.appliedDate);
    }

    if (req.body.followUpDate !== undefined) {
      application.followUpDate = req.body.followUpDate ? new Date(req.body.followUpDate) : undefined;
    }

    if (req.body.referralContact !== undefined && typeof req.body.referralContact === 'object') {
      application.referralContact = {
        name: req.body.referralContact.name ?? application.referralContact?.name ?? '',
        emailOrHandle:
          req.body.referralContact.emailOrHandle ?? application.referralContact?.emailOrHandle ?? '',
        referred:
          req.body.referralContact.referred !== undefined
            ? Boolean(req.body.referralContact.referred)
            : Boolean(application.referralContact?.referred),
        notes: req.body.referralContact.notes ?? application.referralContact?.notes ?? '',
      };
    }

    if (req.body.status !== undefined && req.body.status !== application.status) {
      application.status = req.body.status;
      if (!Array.isArray(application.stageHistory)) {
        application.stageHistory = [];
      }
      application.stageHistory.push({
        stage: req.body.status,
        changedAt: new Date(),
      });
    }

    await application.save();
    return res.json({ data: application });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/applications/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    return res.json({ message: 'Application deleted successfully.', id: deleted._id });
  } catch (err) {
    return next(err);
  }
});

export default router;
