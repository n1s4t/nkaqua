'use client';
import { Analytics } from '@vercel/analytics/react';

export default function SiteAnalytics() {
  return <Analytics beforeSend={event => {
    const url = new URL(event.url);
    if (/^\/(admin|auth|api|cart|account)(\/|$)/.test(url.pathname)) return null;
    url.search = '';
    url.hash = '';
    return { ...event, url: url.toString() };
  }} />;
}
