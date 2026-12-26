import { appConfig } from '../config/app.config';
import { detectRegion } from './regions';
import type { Region } from './regions';

/** The region of the domain itself, ignoring the visitor's own choice. */
export const domainRegion = (): Region =>
  detectRegion({
    stored: null,
    hostname: window.location.hostname,
    domainRegions: appConfig.domainRegions,
  });
