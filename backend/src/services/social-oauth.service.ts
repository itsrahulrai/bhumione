import crypto from 'crypto';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { decryptToken, encryptToken, signOAuthState, verifyOAuthState } from './social-crypto.service';

export type OAuthProvider = 'meta' | 'linkedin' | 'youtube';
export type SocialPlatform = 'facebook_page' | 'instagram_business' | 'linkedin_page' | 'youtube_channel';

export interface DiscoveredSocialAccount {
  platform: SocialPlatform;
  externalAccountId: string;
  accountName: string;
  username?: string | null;
  avatarUrl?: string | null;
  category?: string | null;
  followersCount: number;
  accessToken: string;
  refreshToken?: string | null;
  tokenExpiresAt?: string | null;
  grantedScopes: string[];
  metaBusinessId?: string | null;
}

const discoveryCache = new Map<
  string,
  { tenantId: number; userId: number; accounts: DiscoveredSocialAccount[]; expiresAt: number }
>();

export function derivePlatformCapabilities(platform: SocialPlatform, scopes: string[]) {
  const has = (s: string) => scopes.includes(s);
  if (platform === 'facebook_page') {
    return {
      canPublishImage: has('pages_manage_posts'),
      canPublishVideo: has('pages_manage_posts'),
      canReadInsights: has('pages_read_engagement') || has('read_insights'),
      canReadComments: has('pages_read_engagement'),
      supportsScheduling: true,
      maxImagesPerPost: 10,
      maxCaptionLength: 63206,
    };
  }
  if (platform === 'instagram_business') {
    return {
      canPublishImage: has('instagram_content_publish'),
      canPublishVideo: has('instagram_content_publish'),
      canReadInsights: has('instagram_basic') || has('instagram_manage_insights'),
      canReadComments: has('instagram_manage_comments') || has('instagram_basic'),
      supportsScheduling: true,
      requiresMedia: true,
      maxImagesPerPost: 10,
      maxCaptionLength: 2200,
    };
  }
  if (platform === 'linkedin_page') {
    return {
      canPublishImage: has('w_organization_social'),
      canPublishVideo: has('w_organization_social'),
      canReadInsights: has('r_organization_social'),
      canReadComments: has('r_organization_social'),
      supportsScheduling: true,
      maxImagesPerPost: 9,
      maxCaptionLength: 3000,
    };
  }
  return {
    canPublishImage: false,
    canPublishVideo: has('https://www.googleapis.com/auth/youtube.upload'),
    canReadInsights: has('https://www.googleapis.com/auth/youtube.readonly'),
    canReadComments: has('https://www.googleapis.com/auth/youtube.readonly'),
    supportsScheduling: true,
    requiresVideo: true,
    maxImagesPerPost: 0,
    maxCaptionLength: 5000,
  };
}

export function getSocialOAuthConfigStatus() {
  return {
    meta: {
      configured: Boolean(env.META_APP_ID && env.META_APP_SECRET),
      missingEnv: [
        !env.META_APP_ID ? 'META_APP_ID' : null,
        !env.META_APP_SECRET ? 'META_APP_SECRET' : null,
      ].filter(Boolean),
      supportedPlatforms: ['facebook_page', 'instagram_business'],
    },
    linkedin: {
      configured: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
      missingEnv: [
        !env.LINKEDIN_CLIENT_ID ? 'LINKEDIN_CLIENT_ID' : null,
        !env.LINKEDIN_CLIENT_SECRET ? 'LINKEDIN_CLIENT_SECRET' : null,
      ].filter(Boolean),
      supportedPlatforms: ['linkedin_page'],
    },
    youtube: {
      configured: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
      missingEnv: [
        !env.GOOGLE_CLIENT_ID ? 'GOOGLE_CLIENT_ID' : null,
        !env.GOOGLE_CLIENT_SECRET ? 'GOOGLE_CLIENT_SECRET' : null,
      ].filter(Boolean),
      supportedPlatforms: ['youtube_channel'],
    },
  };
}

export function getSocialOAuthUrl(provider: OAuthProvider, tenantId: number, userId: number) {
  const state = signOAuthState({ tenantId, userId, platform: provider });
  const redirectUri = `${env.API_PUBLIC_URL}/api/v1/social/oauth/${provider}/callback`;

  if (provider === 'meta') {
    if (!env.META_APP_ID || !env.META_APP_SECRET) {
      throw new Error('Meta OAuth is not configured on this server (missing META_APP_ID / META_APP_SECRET).');
    }
    const scopes = [
      'pages_show_list',
      'pages_read_engagement',
      'pages_manage_posts',
      'instagram_basic',
      'instagram_content_publish',
      'business_management',
    ].join(',');
    const url = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(
      env.META_APP_ID
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(
      state
    )}&scope=${encodeURIComponent(scopes)}&response_type=code`;
    return { url, redirectUri };
  }

  if (provider === 'linkedin') {
    if (!env.LINKEDIN_CLIENT_ID || !env.LINKEDIN_CLIENT_SECRET) {
      throw new Error(
        'LinkedIn OAuth is not configured on this server (missing LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET).'
      );
    }
    const scopes = ['r_organization_social', 'w_organization_social', 'rw_organization_admin'].join(' ');
    const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${encodeURIComponent(
      env.LINKEDIN_CLIENT_ID
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(
      state
    )}&scope=${encodeURIComponent(scopes)}`;
    return { url, redirectUri };
  }

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw new Error(
      'YouTube / Google OAuth is not configured on this server (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).'
    );
  }
  const scopes = [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/youtube.upload',
  ].join(' ');
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
    env.GOOGLE_CLIENT_ID
  )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(
    scopes
  )}&access_type=offline&prompt=consent&state=${encodeURIComponent(state)}`;
  return { url, redirectUri };
}

export async function handleSocialOAuthCallback(provider: OAuthProvider, code: string, state: string) {
  const verified = verifyOAuthState(state);
  if (verified.platform !== provider) {
    throw new Error('OAuth provider mismatch');
  }
  const redirectUri = `${env.API_PUBLIC_URL}/api/v1/social/oauth/${provider}/callback`;
  const discovered: DiscoveredSocialAccount[] = [];

  if (provider === 'meta') {
    const tokenRes = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${encodeURIComponent(
        env.META_APP_ID!
      )}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${encodeURIComponent(
        env.META_APP_SECRET!
      )}&code=${encodeURIComponent(code)}`
    );
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      expires_in?: number;
      error?: { message?: string };
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error?.message || 'Failed to exchange Meta OAuth code');
    }

    // Exchange for long-lived user token (60 days)
    const llRes = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${encodeURIComponent(
        env.META_APP_ID!
      )}&client_secret=${encodeURIComponent(env.META_APP_SECRET!)}&fb_exchange_token=${encodeURIComponent(
        tokenJson.access_token
      )}`
    );
    const llJson = (await llRes.json()) as { access_token?: string; expires_in?: number };
    const userToken = llJson.access_token || tokenJson.access_token;
    const expiresAt = llJson.expires_in
      ? new Date(Date.now() + llJson.expires_in * 1000).toISOString()
      : new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString();

    const permsRes = await fetch(
      `https://graph.facebook.com/v19.0/me/permissions?access_token=${encodeURIComponent(userToken)}`
    );
    const permsJson = (await permsRes.json()) as {
      data?: Array<{ permission: string; status: string }>;
    };
    const grantedScopes = (permsJson.data || [])
      .filter((p) => p.status === 'granted')
      .map((p) => p.permission);

    const pagesRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,category,fan_count,picture{url},access_token,instagram_business_account{id,username,name,followers_count,profile_picture_url}&access_token=${encodeURIComponent(
        userToken
      )}`
    );
    const pagesJson = (await pagesRes.json()) as {
      data?: Array<{
        id: string;
        name: string;
        category?: string;
        fan_count?: number;
        picture?: { data?: { url?: string } };
        access_token: string;
        instagram_business_account?: {
          id: string;
          username?: string;
          name?: string;
          followers_count?: number;
          profile_picture_url?: string;
        };
      }>;
      error?: { message?: string };
    };
    if (!pagesRes.ok || pagesJson.error) {
      throw new Error(pagesJson.error?.message || 'Failed to fetch Facebook Pages');
    }

    for (const page of pagesJson.data || []) {
      discovered.push({
        platform: 'facebook_page',
        externalAccountId: page.id,
        accountName: page.name,
        username: page.id,
        avatarUrl: page.picture?.data?.url || null,
        category: page.category || 'Facebook Page',
        followersCount: page.fan_count || 0,
        accessToken: page.access_token || userToken,
        tokenExpiresAt: expiresAt,
        grantedScopes,
      });

      if (page.instagram_business_account?.id) {
        const ig = page.instagram_business_account;
        discovered.push({
          platform: 'instagram_business',
          externalAccountId: ig.id,
          accountName: ig.name || ig.username || `${page.name} (Instagram)`,
          username: ig.username || null,
          avatarUrl: ig.profile_picture_url || null,
          category: 'Instagram Professional',
          followersCount: ig.followers_count || 0,
          accessToken: page.access_token || userToken,
          tokenExpiresAt: expiresAt,
          grantedScopes,
        });
      }
    }
  } else if (provider === 'linkedin') {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: env.LINKEDIN_CLIENT_ID!,
      client_secret: env.LINKEDIN_CLIENT_SECRET!,
    });
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
      error_description?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error_description || 'LinkedIn OAuth token exchange failed');
    }
    const grantedScopes = (tokenJson.scope || 'r_organization_social w_organization_social').split(/[,\s]+/);
    const expiresAt = tokenJson.expires_in
      ? new Date(Date.now() + tokenJson.expires_in * 1000).toISOString()
      : null;

    const orgRes = await fetch(
      'https://api.linkedin.com/v2/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED&projection=(elements*(organization~(id,localizedName,vanityName)))',
      { headers: { Authorization: `Bearer ${tokenJson.access_token}` } }
    );
    const orgJson = (await orgRes.json()) as {
      elements?: Array<{
        'organization~'?: { id: number; localizedName?: string; vanityName?: string };
      }>;
    };
    for (const el of orgJson.elements || []) {
      const org = el['organization~'];
      if (!org?.id) continue;
      discovered.push({
        platform: 'linkedin_page',
        externalAccountId: String(org.id),
        accountName: org.localizedName || `LinkedIn Org ${org.id}`,
        username: org.vanityName || null,
        category: 'LinkedIn Company Page',
        followersCount: 0,
        accessToken: tokenJson.access_token,
        refreshToken: tokenJson.refresh_token || null,
        tokenExpiresAt: expiresAt,
        grantedScopes,
      });
    }
  } else if (provider === 'youtube') {
    const body = new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID!,
      client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
      error_description?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error_description || 'Google/YouTube OAuth token exchange failed');
    }
    const grantedScopes = (tokenJson.scope || '').split(/\s+/).filter(Boolean);
    const expiresAt = tokenJson.expires_in
      ? new Date(Date.now() + tokenJson.expires_in * 1000).toISOString()
      : null;

    const chRes = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
      { headers: { Authorization: `Bearer ${tokenJson.access_token}` } }
    );
    const chJson = (await chRes.json()) as {
      items?: Array<{
        id: string;
        snippet?: { title?: string; customUrl?: string; thumbnails?: { default?: { url?: string } } };
        statistics?: { subscriberCount?: string };
      }>;
    };
    for (const ch of chJson.items || []) {
      discovered.push({
        platform: 'youtube_channel',
        externalAccountId: ch.id,
        accountName: ch.snippet?.title || `YouTube Channel ${ch.id}`,
        username: ch.snippet?.customUrl || null,
        avatarUrl: ch.snippet?.thumbnails?.default?.url || null,
        category: 'YouTube Channel',
        followersCount: Number(ch.statistics?.subscriberCount || 0),
        accessToken: tokenJson.access_token,
        refreshToken: tokenJson.refresh_token || null,
        tokenExpiresAt: expiresAt,
        grantedScopes,
      });
    }
  }

  const discoveryKey = crypto.randomBytes(16).toString('hex');
  discoveryCache.set(discoveryKey, {
    tenantId: verified.tenantId,
    userId: verified.userId,
    accounts: discovered,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  return { discoveryKey, count: discovered.length };
}

export function getDiscoveredAccounts(discoveryKey: string, tenantId: number) {
  const entry = discoveryCache.get(discoveryKey);
  if (!entry || entry.expiresAt < Date.now() || entry.tenantId !== tenantId) {
    throw new Error('Account selection session expired. Please authorize again.');
  }
  return entry.accounts.map((a) => ({
    platform: a.platform,
    externalAccountId: a.externalAccountId,
    accountName: a.accountName,
    username: a.username,
    avatarUrl: a.avatarUrl,
    category: a.category,
    followersCount: a.followersCount,
    grantedScopes: a.grantedScopes,
    capabilities: derivePlatformCapabilities(a.platform, a.grantedScopes),
  }));
}

export async function saveSelectedDiscoveredAccounts(
  discoveryKey: string,
  externalAccountIds: string[],
  tenantId: number,
  userId: number
) {
  const entry = discoveryCache.get(discoveryKey);
  if (!entry || entry.expiresAt < Date.now() || entry.tenantId !== tenantId) {
    throw new Error('Account selection session expired. Please authorize again.');
  }

  const selected = entry.accounts.filter((a) => externalAccountIds.includes(a.externalAccountId));
  const saved = [];
  for (const acc of selected) {
    const caps = derivePlatformCapabilities(acc.platform, acc.grantedScopes);
    const row = await prisma.socialAccount.upsert({
      where: {
        tenantId_platform_externalAccountId: {
          tenantId,
          platform: acc.platform,
          externalAccountId: acc.externalAccountId,
        },
      },
      update: {
        accountName: acc.accountName,
        username: acc.username || null,
        avatarUrl: acc.avatarUrl || null,
        category: acc.category || null,
        followersCount: acc.followersCount,
        encryptedAccessToken: encryptToken(acc.accessToken),
        encryptedRefreshToken: encryptToken(acc.refreshToken || null),
        tokenExpiresAt: acc.tokenExpiresAt ? new Date(acc.tokenExpiresAt) : null,
        grantedScopes: JSON.stringify(acc.grantedScopes),
        capabilities: JSON.stringify(caps),
        status: 'connected',
        lastError: null,
        lastSyncedAt: new Date(),
      },
      create: {
        tenantId,
        platform: acc.platform,
        externalAccountId: acc.externalAccountId,
        accountName: acc.accountName,
        username: acc.username || null,
        avatarUrl: acc.avatarUrl || null,
        category: acc.category || null,
        followersCount: acc.followersCount,
        encryptedAccessToken: encryptToken(acc.accessToken),
        encryptedRefreshToken: encryptToken(acc.refreshToken || null),
        tokenExpiresAt: acc.tokenExpiresAt ? new Date(acc.tokenExpiresAt) : null,
        grantedScopes: JSON.stringify(acc.grantedScopes),
        capabilities: JSON.stringify(caps),
        status: 'connected',
        lastSyncedAt: new Date(),
        createdBy: userId,
      },
    });
    await prisma.socialActivityLog.create({
      data: {
        tenantId,
        socialAccountId: row.id,
        action: 'account_connected',
        status: 'success',
        details: `Connected ${acc.platform} (${acc.accountName}) via OAuth.`,
      },
    });
    saved.push(row);
  }
  discoveryCache.delete(discoveryKey);
  return saved;
}

export async function listSocialAccounts(tenantId: number) {
  const rows = await prisma.socialAccount.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
  });

  const now = Date.now();
  return rows.map((r) => {
    const isExpired = r.tokenExpiresAt ? r.tokenExpiresAt.getTime() < now : false;
    const status = r.status === 'connected' && isExpired ? 'expired' : r.status;
    return {
      id: r.id,
      tenantId: r.tenantId,
      platform: r.platform as SocialPlatform,
      externalAccountId: r.externalAccountId,
      accountName: r.accountName,
      username: r.username,
      avatarUrl: r.avatarUrl,
      category: r.category,
      followersCount: r.followersCount,
      tokenExpiresAt: r.tokenExpiresAt,
      grantedScopes: r.grantedScopes ? (JSON.parse(r.grantedScopes) as string[]) : [],
      capabilities: r.capabilities ? (JSON.parse(r.capabilities) as Record<string, unknown>) : {},
      status,
      lastError: r.lastError,
      lastSyncedAt: r.lastSyncedAt,
      adIntegrationId: r.adIntegrationId,
      metaBusinessId: r.metaBusinessId,
    };
  });
}

export async function disconnectSocialAccount(id: number, tenantId: number) {
  const acc = await prisma.socialAccount.findFirst({ where: { id, tenantId } });
  if (!acc) throw new Error('Social account not found');
  await prisma.socialAccount.update({
    where: { id },
    data: {
      status: 'disconnected',
      encryptedAccessToken: null,
      encryptedRefreshToken: null,
    },
  });
  await prisma.socialActivityLog.create({
    data: {
      tenantId,
      socialAccountId: id,
      action: 'account_disconnected',
      status: 'warning',
      details: `Disconnected ${acc.accountName}`,
    },
  });
  return { disconnected: true };
}

export async function associateSocialWithAdAccount(
  socialAccountId: number,
  adIntegrationId: number | null,
  metaBusinessId: string | null,
  tenantId: number
) {
  const acc = await prisma.socialAccount.findFirst({ where: { id: socialAccountId, tenantId } });
  if (!acc) throw new Error('Social account not found');
  return prisma.socialAccount.update({
    where: { id: socialAccountId },
    data: { adIntegrationId, metaBusinessId },
  });
}

export function getDecryptedSocialToken(account: { encryptedAccessToken: string | null }): string | null {
  return decryptToken(account.encryptedAccessToken);
}
