import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's active organization
    const orgMembership = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        status: 'ACTIVE',
      },
    });

    if (!orgMembership) {
      return NextResponse.json({ error: 'No active organization' }, { status: 404 });
    }

    const organizationId = orgMembership.organizationId;
    const isAdmin = ['ADMIN', 'OWNER'].includes(orgMembership.role);

    // Get date range from query params (default to last 30 days)
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') || '30');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Basic metrics
    const totalCalls = await prisma.call.count({
      where: {
        organizationId,
        createdAt: { gte: startDate },
      },
    });

    const completedCalls = await prisma.call.count({
      where: {
        organizationId,
        status: 'COMPLETED',
        createdAt: { gte: startDate },
      },
    });

    const totalDuration = await prisma.call.aggregate({
      where: {
        organizationId,
        status: 'COMPLETED',
        createdAt: { gte: startDate },
      },
      _sum: {
        duration: true,
      },
    });

    const averageDuration = totalDuration._sum.duration 
      ? Math.round(totalDuration._sum.duration / completedCalls) 
      : 0;

    // Sentiment analysis
    const sentimentStats = await prisma.call.groupBy({
      by: ['sentiment'],
      where: {
        organizationId,
        sentiment: { not: null },
        createdAt: { gte: startDate },
      },
      _count: {
        sentiment: true,
      },
    });

    // Call status distribution
    const statusStats = await prisma.call.groupBy({
      by: ['status'],
      where: {
        organizationId,
        createdAt: { gte: startDate },
      },
      _count: {
        status: true,
      },
    });

    // Weekly call trends
    const weeklyTrends = await prisma.$queryRaw`
      SELECT 
        strftime('%Y-%W', createdAt) as week,
        COUNT(*) as callCount,
        AVG(duration) as avgDuration
      FROM Call 
      WHERE organizationId = ${organizationId} 
        AND createdAt >= ${startDate}
      GROUP BY strftime('%Y-%W', createdAt)
      ORDER BY week DESC
      LIMIT 12
    `;

    // Top insights
    const topInsights = await prisma.callInsight.groupBy({
      by: ['type'],
      where: {
        call: {
          organizationId,
          createdAt: { gte: startDate },
        },
      },
      _count: {
        type: true,
      },
      orderBy: {
        _count: {
          type: 'desc',
        },
      },
      take: 5,
    });

    // Recent activity
    const recentCalls = await prisma.call.findMany({
      where: {
        organizationId,
        createdAt: { gte: startDate },
      },
      include: {
        participants: true,
        insights: {
          take: 3,
          orderBy: { createdAt: 'desc' },
        },
        notes: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Team performance (if admin)
    let teamStats = null;
    if (isAdmin) {
      teamStats = await prisma.team.findMany({
        where: {
          organizationId,
        },
        include: {
          _count: {
            select: {
              calls: {
                where: {
                  createdAt: { gte: startDate },
                },
              },
              members: true,
            },
          },
        },
      });
    }

    // Member activity (if admin)
    let memberStats = null;
    if (isAdmin) {
      memberStats = await prisma.organizationMember.findMany({
        where: {
          organizationId,
          status: 'ACTIVE',
        },
        include: {
          user: {
            select: { name: true, email: true },
          },
          _count: {
            select: {
              user: {
                calls: {
                  where: {
                    organizationId,
                    createdAt: { gte: startDate },
                  },
                },
              },
            },
          },
        },
        orderBy: {
          _count: {
            user: {
              calls: {
                where: {
                  organizationId,
                  createdAt: { gte: startDate },
                },
              },
            },
          },
        },
        take: 10,
      });
    }

    // AI insights summary
    const aiInsightsSummary = await prisma.callInsight.groupBy({
      by: ['type'],
      where: {
        call: {
          organizationId,
          createdAt: { gte: startDate },
        },
      },
      _count: {
        type: true,
      },
      _avg: {
        confidence: true,
      },
    });

    return NextResponse.json({
      metrics: {
        totalCalls,
        completedCalls,
        averageDuration,
        completionRate: totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0,
      },
      sentiment: sentimentStats,
      status: statusStats,
      trends: weeklyTrends,
      topInsights,
      recentActivity: recentCalls,
      teamStats: isAdmin ? teamStats : null,
      memberStats: isAdmin ? memberStats : null,
      aiInsights: aiInsightsSummary,
      dateRange: {
        start: startDate,
        end: new Date(),
        days,
      },
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 