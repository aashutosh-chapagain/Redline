import { supabase } from '@/lib/supabase';
import { db } from '@/db/client';
import { sites, users } from '@/db/schema';
import type { UserRole } from '@/db/types';

type ProfileRow = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  site_ids: string[];
};

type SiteRow = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

// Mirrors the signed-in worker's profile and assigned sites from Supabase
// into the local cache. Runs right after OTP verification succeeds, before
// the site picker needs the data.
export async function syncSignedInProfile(): Promise<void> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw userError ?? new Error('No signed-in user to sync a profile for.');
  }

  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('id, email, name, role, site_ids')
    .eq('id', user.id)
    .single();

  if (profileError || !profileData) {
    throw profileError ?? new Error('No profile found for the signed-in user.');
  }

  // No generated Supabase types yet (no `supabase gen types` step); cast
  // against the exact columns selected above.
  const profile = profileData as ProfileRow;

  const { data: siteData, error: sitesError } = await supabase
    .from('sites')
    .select('id, name, latitude, longitude')
    .in('id', profile.site_ids);

  if (sitesError) {
    throw sitesError;
  }

  const profileSites = (siteData ?? []) as SiteRow[];

  for (const site of profileSites) {
    await db
      .insert(sites)
      .values(site)
      .onConflictDoUpdate({
        target: sites.id,
        set: { name: site.name, latitude: site.latitude, longitude: site.longitude },
      });
  }

  await db
    .insert(users)
    .values({
      id: profile.id,
      email: profile.email,
      name: profile.name,
      role: profile.role,
      siteIds: profile.site_ids,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        email: profile.email,
        name: profile.name,
        role: profile.role,
        siteIds: profile.site_ids,
      },
    });
}
