import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { getDecryptedSocialToken, listSocialAccounts, type SocialPlatform } from './social-oauth.service';

async function fetchWithRetry(url: string, init: RequestInit = {}, retries = 2): Promise<Response> {
  let attempt = 0;
  while (true) {
    const res = await fetch(url, init);
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      attempt++;
      await new Promise((r) => setTimeout(r, 800 * attempt));
      continue;
    }
    return res;
  }
}

export function validateMediaForPlatforms(
  assets: Array<{ mediaType: string; mimeType: string; sizeBytes: number }>,
  platforms: SocialPlatform[]
): string[] {
  const warnings: string[] = [];
  for (const p of platforms) {
    if (p === 'instagram_business' && assets.length === 0) {
      warnings.push('Instagram Business requires at least 1 image or video.');
    }
    if (p === 'youtube_channel' && !assets.some((a) => a.mediaType === 'video')) {
      warnings.push('YouTube Channel requires a video file.');
    }
    if (p === 'instagram_business') {
      for (const a of assets) {
        if (a.mediaType === 'image' && a.sizeBytes > 8 * 1024 * 1024) {
          warnings.push('Instagram images must be under 8 MB.');
        }
        if (a.mediaType === 'video' && a.sizeBytes > 100 * 1024 * 1024) {
          warnings.push('Instagram videos must be under 100 MB.');
        }
      }
    }
  }
  return Array.from(new Set(warnings));
}

export async function listSocialMediaAssets(tenantId: number, propertyId?: number | null) {
  return prisma.socialMediaAsset.findMany({
    where: {
      tenantId,
      ...(propertyId ? { propertyId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 120,
  });
}

export async function createSocialMediaAsset(
  data: {
    tenantId: number;
    propertyId?: number | null;
    fileName: string;
    mimeType: string;
    mediaType: 'image' | 'video';
    url: string;
    sizeBytes: number;
    createdBy: number;
  }
) {
  return prisma.socialMediaAsset.create({
    data: {
      tenantId: data.tenantId,
      propertyId: data.propertyId || null,
      fileName: data.fileName,
      mimeType: data.mimeType,
      mediaType: data.mediaType,
      url: data.url,
      sizeBytes: data.sizeBytes,
      createdBy: data.createdBy,
    },
  });
}

export async function deleteSocialMediaAsset(id: number, tenantId: number) {
  const existing = await prisma.socialMediaAsset.findFirst({ where: { id, tenantId } });
  if (!existing) throw new Error('Media asset not found');
  await prisma.socialMediaAsset.delete({ where: { id } });
  return { deleted: true };
}

export async function createOrUpdateSocialPost(
  input: {
    id?: number;
    tenantId: number;
    propertyId?: number | null;
    caption: string;
    hashtags?: string;
    mediaAssetIds?: number[];
    accountIds: number[];
    mode: 'draft' | 'schedule' | 'publish_now';
    scheduledAt?: string | null;
    createdBy: number;
  }
) {
  if (input.accountIds.length === 0) {
    throw new Error('Select at least one connected social account.');
  }

  const accounts = await prisma.socialAccount.findMany({
    where: { id: { in: input.accountIds }, tenantId: input.tenantId },
  });
  if (accounts.length === 0) {
    throw new Error('No valid connected social accounts found.');
  }

  const mediaIds = input.mediaAssetIds || [];
  const assets = mediaIds.length
    ? await prisma.socialMediaAsset.findMany({
        where: { id: { in: mediaIds }, tenantId: input.tenantId },
      })
    : [];

  const validationWarnings = validateMediaForPlatforms(
    assets,
    accounts.map((a) => a.platform as SocialPlatform)
  );
  if (input.mode !== 'draft' && validationWarnings.length > 0) {
    throw new Error(validationWarnings.join(' '));
  }

  const status =
    input.mode === 'draft'
      ? 'draft'
      : input.mode === 'schedule'
      ? 'scheduled'
      : 'publishing';

  const scheduledDate =
    input.mode === 'schedule' && input.scheduledAt ? new Date(input.scheduledAt) : null;

  let postId = input.id;
  if (postId) {
    await prisma.socialPostTarget.deleteMany({ where: { postId } });
    await prisma.socialPost.update({
      where: { id: postId },
      data: {
        propertyId: input.propertyId || null,
        caption: input.caption,
        hashtags: input.hashtags || null,
        mediaAssetIds: JSON.stringify(mediaIds),
        status,
        scheduledAt: scheduledDate,
      },
    });
  } else {
    const created = await prisma.socialPost.create({
      data: {
        tenantId: input.tenantId,
        propertyId: input.propertyId || null,
        caption: input.caption,
        hashtags: input.hashtags || null,
        mediaAssetIds: JSON.stringify(mediaIds),
        status,
        scheduledAt: scheduledDate,
        createdBy: input.createdBy,
      },
    });
    postId = created.id;
  }

  for (const acc of accounts) {
    await prisma.socialPostTarget.create({
      data: {
        postId,
        socialAccountId: acc.id,
        platform: acc.platform,
        status: input.mode === 'publish_now' ? 'publishing' : 'pending',
      },
    });
  }

  if (input.mode === 'publish_now') {
    return publishPostToTargets(postId, input.tenantId);
  }

  return prisma.socialPost.findUnique({
    where: { id: postId },
    include: { targets: { include: { socialAccount: { select: { id: true, accountName: true, platform: true } } } } },
  });
}

export async function publishPostToTargets(postId: number, tenantId: number) {
  const post = await prisma.socialPost.findFirst({
    where: { id: postId, tenantId },
    include: {
      targets: { include: { socialAccount: true } },
    },
  });
  if (!post) throw new Error('Social post not found');

  const mediaIds: number[] = post.mediaAssetIds ? JSON.parse(post.mediaAssetIds) : [];
  const assets = mediaIds.length
    ? await prisma.socialMediaAsset.findMany({ where: { id: { in: mediaIds }, tenantId } })
    : [];

  const fullText = [post.caption.trim(), post.hashtags?.trim()].filter(Boolean).join('\n\n');
  let publishedCount = 0;
  let failedCount = 0;

  for (const target of post.targets) {
    const acc = target.socialAccount;
    const token = getDecryptedSocialToken(acc);
    if (acc.status !== 'connected' || !token) {
      failedCount++;
      await prisma.socialPostTarget.update({
        where: { id: target.id },
        data: {
          status: 'failed',
          errorMessage: 'Account is disconnected or token expired. Please reconnect via OAuth.',
        },
      });
      continue;
    }

    if (acc.tokenExpiresAt && acc.tokenExpiresAt.getTime() < Date.now()) {
      failedCount++;
      await prisma.socialAccount.update({ where: { id: acc.id }, data: { status: 'expired' } });
      await prisma.socialPostTarget.update({
        where: { id: target.id },
        data: {
          status: 'failed',
          errorMessage: 'Access token expired. Reconnect account to publish.',
        },
      });
      continue;
    }

    try {
      let externalPostId: string | null = null;
      const firstMedia = assets[0];
      const publicMediaUrl = firstMedia
        ? firstMedia.url.startsWith('http')
          ? firstMedia.url
          : `${env.API_PUBLIC_URL}${firstMedia.url}`
        : null;

      if (acc.platform === 'facebook_page') {
        if (firstMedia?.mediaType === 'image' && publicMediaUrl) {
          const res = await fetchWithRetry(
            `https://graph.facebook.com/v19.0/${encodeURIComponent(acc.externalAccountId)}/photos`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: publicMediaUrl, caption: fullText, access_token: token }),
            }
          );
          const json = (await res.json()) as { id?: string; post_id?: string; error?: { message?: string } };
          if (!res.ok || json.error) throw new Error(json.error?.message || `Facebook API HTTP ${res.status}`);
          externalPostId = json.post_id || json.id || null;
        } else {
          const res = await fetchWithRetry(
            `https://graph.facebook.com/v19.0/${encodeURIComponent(acc.externalAccountId)}/feed`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: fullText, access_token: token }),
            }
          );
          const json = (await res.json()) as { id?: string; error?: { message?: string } };
          if (!res.ok || json.error) throw new Error(json.error?.message || `Facebook API HTTP ${res.status}`);
          externalPostId = json.id || null;
        }
      } else if (acc.platform === 'instagram_business') {
        if (!publicMediaUrl) {
          throw new Error('Instagram Business publishing requires a publicly accessible image or video.');
        }
        const containerBody: Record<string, string> = {
          caption: fullText,
          access_token: token,
        };
        if (firstMedia?.mediaType === 'video') {
          containerBody.media_type = 'REELS';
          containerBody.video_url = publicMediaUrl;
        } else {
          containerBody.image_url = publicMediaUrl;
        }

        const cRes = await fetchWithRetry(
          `https://graph.facebook.com/v19.0/${encodeURIComponent(acc.externalAccountId)}/media`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(containerBody),
          }
        );
        const cJson = (await cRes.json()) as { id?: string; error?: { message?: string } };
        if (!cRes.ok || !cJson.id) {
          throw new Error(cJson.error?.message || `Instagram container error HTTP ${cRes.status}`);
        }

        const pRes = await fetchWithRetry(
          `https://graph.facebook.com/v19.0/${encodeURIComponent(acc.externalAccountId)}/media_publish`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ creation_id: cJson.id, access_token: token }),
          }
        );
        const pJson = (await pRes.json()) as { id?: string; error?: { message?: string } };
        if (!pRes.ok || !pJson.id) {
          throw new Error(pJson.error?.message || `Instagram publish error HTTP ${pRes.status}`);
        }
        externalPostId = pJson.id;
      } else if (acc.platform === 'linkedin_page') {
        const res = await fetchWithRetry('https://api.linkedin.com/v2/ugcPosts', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0',
          },
          body: JSON.stringify({
            author: `urn:li:organization:${acc.externalAccountId}`,
            lifecycleState: 'PUBLISHED',
            specificContent: {
              'com.linkedin.ugc.ShareContent': {
                shareCommentary: { text: fullText },
                shareMediaCategory: 'NONE',
              },
            },
            visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
          }),
        });
        const json = (await res.json()) as { id?: string; message?: string };
        if (!res.ok) throw new Error(json.message || `LinkedIn API HTTP ${res.status}`);
        externalPostId = json.id || null;
      } else if (acc.platform === 'youtube_channel') {
        if (!firstMedia || firstMedia.mediaType !== 'video') {
          throw new Error('YouTube publishing requires a video asset.');
        }
        throw new Error(
          'YouTube resumable video upload requires a verified Google API OAuth app with youtube.upload scope enabled.'
        );
      }

      publishedCount++;
      await prisma.socialPostTarget.update({
        where: { id: target.id },
        data: {
          status: 'published',
          externalPostId,
          publishedAt: new Date(),
          errorMessage: null,
        },
      });
      await prisma.socialActivityLog.create({
        data: {
          tenantId,
          socialAccountId: acc.id,
          action: 'post_published',
          status: 'success',
          details: `Published post #${post.id} to ${acc.accountName}.`,
        },
      });
    } catch (err) {
      failedCount++;
      const errMsg = err instanceof Error ? err.message : 'Publishing failed';
      await prisma.socialPostTarget.update({
        where: { id: target.id },
        data: { status: 'failed', errorMessage: errMsg },
      });
      await prisma.socialActivityLog.create({
        data: {
          tenantId,
          socialAccountId: acc.id,
          action: 'post_publish_failed',
          status: 'error',
          details: `${acc.accountName}: ${errMsg}`,
        },
      });
    }
  }

  const finalStatus =
    publishedCount > 0 && failedCount === 0
      ? 'published'
      : publishedCount > 0 && failedCount > 0
      ? 'partially_failed'
      : 'failed';

  return prisma.socialPost.update({
    where: { id: post.id },
    data: {
      status: finalStatus,
      publishedAt: publishedCount > 0 ? new Date() : null,
    },
    include: {
      targets: { include: { socialAccount: { select: { id: true, accountName: true, platform: true } } } },
    },
  });
}

export async function rescheduleSocialPost(
  postId: number,
  tenantId: number,
  data: { scheduledAt?: string | null; caption?: string; hashtags?: string; status?: 'draft' | 'scheduled' }
) {
  const existing = await prisma.socialPost.findFirst({ where: { id: postId, tenantId } });
  if (!existing) throw new Error('Post not found');
  return prisma.socialPost.update({
    where: { id: postId },
    data: {
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : existing.scheduledAt,
      caption: data.caption ?? existing.caption,
      hashtags: data.hashtags ?? existing.hashtags,
      status: data.status ?? existing.status,
    },
  });
}

export async function getSocialDashboardData(tenantId: number) {
  const [accounts, posts, assets, properties, activities, adIntegrations] = await Promise.all([
    listSocialAccounts(tenantId),
    prisma.socialPost.findMany({
      where: { tenantId },
      include: {
        targets: {
          include: {
            socialAccount: { select: { id: true, accountName: true, platform: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
    prisma.socialMediaAsset.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.property.findMany({
      select: { id: true, projectName: true },
      orderBy: { projectName: 'asc' },
    }),
    prisma.socialActivityLog.findMany({
      where: { tenantId },
      include: { socialAccount: { select: { accountName: true, platform: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.adIntegration.findMany({
      select: { id: true, platform: true, accountName: true, adAccountId: true, status: true },
    }),
  ]);

  const propMap = new Map(properties.map((p) => [p.id, p.projectName]));
  const connectedAccounts = accounts.filter((a) => a.status === 'connected');
  const totalFollowers = accounts.reduce((s, a) => s + a.followersCount, 0);
  const publishedPosts = posts.filter((p) => p.status === 'published' || p.status === 'partially_failed');

  let totalReach = 0;
  let totalImpressions = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let totalShares = 0;

  const platformStats = new Map<
    string,
    { platform: string; accounts: number; followers: number; posts: number; reach: number; impressions: number; engagement: number }
  >();

  for (const a of accounts) {
    const cur = platformStats.get(a.platform) || {
      platform: a.platform,
      accounts: 0,
      followers: 0,
      posts: 0,
      reach: 0,
      impressions: 0,
      engagement: 0,
    };
    cur.accounts += 1;
    cur.followers += a.followersCount;
    platformStats.set(a.platform, cur);
  }

  for (const p of posts) {
    for (const t of p.targets) {
      totalReach += t.reach;
      totalImpressions += t.impressions;
      totalLikes += t.likes;
      totalComments += t.comments;
      totalShares += t.shares;

      const cur = platformStats.get(t.platform);
      if (cur) {
        if (t.status === 'published') cur.posts += 1;
        cur.reach += t.reach;
        cur.impressions += t.impressions;
        cur.engagement += t.likes + t.comments + t.shares;
      }
    }
  }

  const totalEngagement = totalLikes + totalComments + totalShares;
  const engagementRate =
    totalReach > 0 ? Number(((totalEngagement / totalReach) * 100).toFixed(2)) : 0;

  // Project-wise content performance
  const projectMap = new Map<
    number,
    { propertyId: number; projectName: string; posts: number; reach: number; engagement: number }
  >();
  for (const p of posts) {
    if (!p.propertyId) continue;
    const cur = projectMap.get(p.propertyId) || {
      propertyId: p.propertyId,
      projectName: propMap.get(p.propertyId) || `Project #${p.propertyId}`,
      posts: 0,
      reach: 0,
      engagement: 0,
    };
    cur.posts += 1;
    for (const t of p.targets) {
      cur.reach += t.reach;
      cur.engagement += t.likes + t.comments + t.shares;
    }
    projectMap.set(p.propertyId, cur);
  }

  return {
    summary: {
      connectedAccounts: connectedAccounts.length,
      totalAccounts: accounts.length,
      totalFollowers,
      publishedPosts: publishedPosts.length,
      totalPosts: posts.length,
      totalReach,
      totalImpressions,
      totalLikes,
      totalComments,
      totalShares,
      totalEngagement,
      engagementRate,
    },
    accounts,
    posts: posts.map((p) => ({
      ...p,
      propertyName: p.propertyId ? propMap.get(p.propertyId) || 'General' : 'All Projects',
      mediaAssetIds: p.mediaAssetIds ? (JSON.parse(p.mediaAssetIds) as number[]) : [],
    })),
    mediaAssets: assets.map((a) => ({
      ...a,
      propertyName: a.propertyId ? propMap.get(a.propertyId) || 'General' : 'All Projects',
    })),
    properties: properties.map((p) => ({ id: p.id, name: p.projectName })),
    activities,
    platformAnalytics: Array.from(platformStats.values()),
    projectAnalytics: Array.from(projectMap.values()),
    adIntegrations,
  };
}

export async function syncSocialAnalytics(tenantId: number) {
  const accounts = await prisma.socialAccount.findMany({
    where: { tenantId, status: 'connected' },
  });
  let syncedTargets = 0;

  for (const acc of accounts) {
    const token = getDecryptedSocialToken(acc);
    if (!token) continue;

    if (acc.platform === 'facebook_page') {
      const targets = await prisma.socialPostTarget.findMany({
        where: { socialAccountId: acc.id, status: 'published', externalPostId: { not: null } },
        take: 25,
      });
      for (const t of targets) {
        try {
          const res = await fetchWithRetry(
            `https://graph.facebook.com/v19.0/${encodeURIComponent(
              t.externalPostId!
            )}?fields=likes.summary(true),comments.summary(true),shares&access_token=${encodeURIComponent(token)}`
          );
          if (!res.ok) continue;
          const json = (await res.json()) as {
            likes?: { summary?: { total_count?: number } };
            comments?: { summary?: { total_count?: number } };
            shares?: { count?: number };
          };
          const likes = json.likes?.summary?.total_count || 0;
          const comments = json.comments?.summary?.total_count || 0;
          const shares = json.shares?.count || 0;
          await prisma.socialPostTarget.update({
            where: { id: t.id },
            data: {
              likes,
              comments,
              shares,
              lastAnalyticsSyncAt: new Date(),
            },
          });
          syncedTargets++;
        } catch {
          // continue cleanly
        }
      }
    }
    await prisma.socialAccount.update({
      where: { id: acc.id },
      data: { lastSyncedAt: new Date() },
    });
  }

  return { syncedTargets };
}

let schedulerStarted = false;
export function startSocialBackgroundScheduler() {
  if (schedulerStarted) return;
  schedulerStarted = true;
  setInterval(async () => {
    try {
      const duePosts = await prisma.socialPost.findMany({
        where: {
          status: 'scheduled',
          scheduledAt: { lte: new Date() },
        },
        take: 10,
      });
      for (const p of duePosts) {
        await publishPostToTargets(p.id, p.tenantId);
      }
    } catch {
      // background tick resilient
    }
  }, 60 * 1000);
}
