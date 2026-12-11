/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { getDocById } from '../services/dataService';
import { FirestoreSiteSettings } from '../types';

export interface SiteSettings {
  liveAppLink: string;
  testSeriesLink: string;
  offerPercent: number;
  offerCouponCode: string;
}

const DEFAULTS: SiteSettings = {
  // GAME Live App on the Play Store — replaces the old ClassPlus portal link.
  liveAppLink: 'https://play.google.com/store/apps/details?id=co.penny.wpsvp',
  // The Test Series card opens the Test Series page on our own website,
  // not a third-party portal.
  testSeriesLink: 'https://www.gameacademy.in/test-series',
  offerPercent: 15, // placeholder — GAME to confirm
  offerCouponCode: '',
};

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULTS);
  useEffect(() => {
    let on = true;
    getDocById<FirestoreSiteSettings>('settings', 'site').then((data) => {
      if (!on || !data) return;
      setSettings({
        liveAppLink: data.gameLiveAppLink || DEFAULTS.liveAppLink,
        testSeriesLink: data.testSeriesPortalLink || DEFAULTS.testSeriesLink,
        offerPercent: typeof data.offerPercent === 'number' && data.offerPercent > 0 ? data.offerPercent : DEFAULTS.offerPercent,
        offerCouponCode: data.offerCouponCode || DEFAULTS.offerCouponCode,
      });
    });
    return () => { on = false; };
  }, []);
  return settings;
}
