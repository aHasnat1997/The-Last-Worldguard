import {
  ActivityIcon,
  ChartLineIcon,
  LogOutIcon,
  ScrollTextIcon,
  SettingsIcon,
  SwordsIcon,
  UsersIcon,
} from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";
import { toast } from "sonner";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { explain, signOut, type Admin } from "@/lib/api";
import { endSession } from "@/lib/query-client";

const PAGES = [
  { to: "/", label: "Overview", Icon: ActivityIcon },
  { to: "/analytics", label: "Analytics", Icon: ChartLineIcon },
  { to: "/players", label: "Players", Icon: UsersIcon },
  { to: "/battles", label: "Battles", Icon: SwordsIcon },
  { to: "/audit", label: "Audit log", Icon: ScrollTextIcon },
  { to: "/settings", label: "Settings", Icon: SettingsIcon },
] as const;

/**
 * Lists the pages.
 *
 * @returns The links.
 */
function Navigation() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarMenu>
      {PAGES.map(({ to, label, Icon }) => {
        const isActive = to === "/" ? pathname === to : pathname.startsWith(to);
        return (
          <SidebarMenuItem key={to}>
            <SidebarMenuButton
              isActive={isActive}
              tooltip={label}
              render={
                <Link
                  to={to}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                />
              }
            >
              <Icon />
              <span>{label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

/** Props for {@link Shell}. */
export interface ShellProps {
  /** Who is signed in. */
  admin: Admin;
}

/**
 * The frame around every page: navigation and who is signed in.
 *
 * @param props - See {@link ShellProps}.
 * @returns The dashboard.
 */
export function Shell({ admin }: ShellProps) {
  const leave = async () => {
    try {
      await signOut();
      endSession();
    } catch (error) {
      toast.error(explain(error));
    }
  };
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 py-1">
            <img src="/icon.png" alt="" className="size-8 shrink-0 rounded-md" />
            <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">Worldguard admin</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <nav aria-label="Pages">
                <Navigation />
              </nav>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <p
            className="truncate px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden"
            title={admin.email}
          >
            {admin.email}
          </p>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Sign out" onClick={() => void leave()}>
                <LogOutIcon />
                <span>Sign out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <div className="p-4 pb-0">
          <SidebarTrigger />
        </div>
        <div className="mx-auto w-full max-w-400 p-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
