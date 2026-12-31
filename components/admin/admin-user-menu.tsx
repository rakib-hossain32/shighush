"use client";

import { useState } from "react";
import { KeyRoundIcon, LogOutIcon, ShieldCheckIcon } from "lucide-react";

import { ChangePasswordDialog } from "@/components/admin/change-password-dialog";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/ui/status-badge";
import { logoutAction } from "@/lib/auth/actions";
import { USER_ROLE_META } from "@/lib/domain/enums";
import { capabilitiesFor } from "@/lib/auth/permissions";
import { formatBnNumber } from "@/lib/format";
import type { StaffUser } from "@/services/_shared/types";

/**
 * Two deliberate changes from the previous `nav-user.tsx`:
 *
 *  1. `user` is a prop from the server-verified session instead of a `localStorage` read
 *     inside `useEffect` — no flash of the wrong identity, and nothing a client can forge.
 *
 *  2. The avatar is rendered locally from initials. The old version built a
 *     `ui-avatars.com/api/?name=…` URL, which sent every moderator's name to a third party
 *     on every page load. §12.2 rules out third-party requests, and on this platform the
 *     staff roster is itself sensitive.
 */
export function AdminUserMenu({ user }: { user: StaffUser }) {
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const roleMeta = USER_ROLE_META[user.role];
  const initial = user.name.trim().charAt(0) || "শ";
  const capabilityCount = capabilitiesFor(user.role).length;

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <Avatar className="size-8 cursor-pointer">
          <AvatarFallback className="bg-foreground text-sm font-bold text-background">
            {initial}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-start gap-3 p-2">
          <Avatar className="size-10">
            <AvatarFallback className="bg-foreground font-bold text-background">
              {initial}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-foreground">{user.name}</p>
            {user.email && (
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            )}
            <StatusBadge className="mt-1" size="sm" tone={roleMeta.tone}>
              {roleMeta.label}
            </StatusBadge>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem disabled>
            <ShieldCheckIcon />
            {formatBnNumber(capabilityCount)}টি অনুমতি সক্রিয়
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setChangePasswordOpen(true)}>
            <KeyRoundIcon />
            পাসওয়ার্ড বদলান
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/*
          A form, not an onClick: logout clears an httpOnly cookie, which only the server
          can do. It also means logout works without JavaScript.
        */}
        <form action={logoutAction}>
          <DropdownMenuItem
            className="w-full"
            render={<button type="submit" />}
            variant="destructive"
          >
            <LogOutIcon />
            লগআউট
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>

    {/* Sibling of the menu, not inside it: opening the dialog closes
        the dropdown, and the dialog must survive that. */}
    <ChangePasswordDialog
      onOpenChange={setChangePasswordOpen}
      open={changePasswordOpen}
    />
    </>
  );
}
