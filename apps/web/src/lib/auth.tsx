'use client';

import React from 'react';
import { useUser, UserButton } from '@clerk/nextjs';

/** Clerk is active only when a publishable key is configured; otherwise the app runs as a local guest. */
export const AUTH_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const guest = { isSignedIn: true, user: { firstName: 'Guest', fullName: 'Guest Engineer', username: 'guest' } } as unknown as ReturnType<typeof useUser>;

// AUTH_ENABLED is a build-time constant, so the hook order never changes between renders.
export const useAppUser = (): ReturnType<typeof useUser> => (AUTH_ENABLED ? useUser() : guest); // eslint-disable-line react-hooks/rules-of-hooks

export const AppUserButton: React.FC = () =>
  AUTH_ENABLED ? <UserButton /> : <span className="text-[11px] font-semibold text-slate-400">Guest (local)</span>;
