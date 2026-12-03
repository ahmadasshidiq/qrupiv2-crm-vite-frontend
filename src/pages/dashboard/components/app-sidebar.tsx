import { ChevronDown, LogOut } from "@/lib/icons";
import { useState } from "react";
import qrupiLogo from "@/assets/qrupi-logo.png";
import qrupiLogoWhite from "@/assets/qrupi-logo-white.png";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  ADMINISTRATION_NAVIGATION,
  INSIGHT_NAVIGATION,
  MAIN_NAVIGATION,
} from "../page.config";
import type { NavigationItem } from "../types";
import {
  canAccessMenu,
  hasPermission,
  getAuthUser,
  getRoleName,
  clearSession,
} from "@/lib/auth/session";
import { apiRequest } from "@/lib/api/client";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";

export function AppSidebar() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const navigate = useNavigate();
  const authUser = getAuthUser();
  const userIdentity =
    `${authUser?.type ?? ""} ${getRoleName(authUser)}`.toLowerCase();
  const isSelfAttendance =
    userIdentity.includes("teacher") ||
    userIdentity.includes("instructor") ||
    userIdentity.includes("instruktur") ||
    userIdentity.includes("guru") ||
    userIdentity.includes("staff");
  const insightNavigation = INSIGHT_NAVIGATION.map((item) =>
    item.label === "Absensi"
      ? {
          ...item,
          href: isSelfAttendance ? "/attendances/me" : item.href,
          children: item.children?.map((child) =>
            child.label === "Guru" && isSelfAttendance
              ? { ...child, href: "/attendances/me" }
              : child,
          ),
        }
      : item,
  );

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Clear local UI state even when the server session is already expired.
    } finally {
      clearSession();
      navigate("/login", { replace: true });
    }
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-zinc-200/80 bg-white dark:border-white/10 dark:bg-slate-900"
    >
      <SidebarHeader className="relative h-20 shrink-0 p-0">
        <a
          href="/dashboard"
          className="ml-5 mt-6 absolute inset-0 flex group-data-[collapsible=icon]:hidden"
        >
          <img
            src={isDark ? qrupiLogoWhite : qrupiLogo}
            alt="Qrupi"
            className="block h-auto w-24 object-contain object-center"
          />
        </a>
        <a
          href="/dashboard"
          className="absolute top-[3rem] right-0 left-0 hidden items-center justify-center group-data-[collapsible=icon]:flex"
          aria-label="Dashboard Qrupi"
        >
          <img
            src={isDark ? "/logo-id-white.png" : "/logo-id.png"}
            alt="Qrupi"
            className="size-5 object-contain"
          />
        </a>
      </SidebarHeader>
      <SidebarContent className="px-2 py-4 group-data-[collapsible=icon]:px-0">
        <NavigationGroup label="Workspace" items={MAIN_NAVIGATION} />
        <NavigationGroup label="Insight & sistem" items={insightNavigation} />
        <NavigationGroup
          label="Administrasi"
          items={ADMINISTRATION_NAVIGATION}
        />
      </SidebarContent>
      <SidebarFooter className="border-t border-zinc-200/70 p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0 dark:border-white/10">
        <ThemeToggle />
        <Button
          variant="ghost"
          className="mb-2 h-11 w-full justify-start gap-3 rounded-xl px-2 text-zinc-500 group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 dark:text-red-400 hover:bg-red-50 dark:hover:text-red-300"
          onClick={logout}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg">
            <LogOut className="size-4 text-red-500" />
          </span>
          <span className="group-data-[collapsible=icon]:hidden text-red-500">
            Keluar
          </span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}

function NavigationGroup({
  label,
  items,
}: {
  label: string;
  items: NavigationItem[];
}) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const closeMobileSidebar = () => {
    if (isMobile) setOpenMobile(false);
  };
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {},
  );
  const currentHref = `${pathname}${search}`;
  const visibleItems = items
    .map((item) => ({
      ...item,
      children: item.children?.filter(
        (child) =>
        child.href.endsWith("/me") || canOpenItem(child),
      ),
    }))
    .filter(
      (item) =>
        modelFromHref(item.href) === "dashboard" ||
        canOpenItem(item) ||
        Boolean(item.children?.length),
    );

  if (visibleItems.length === 0) return null;

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="px-3 text-[10px] tracking-wider text-zinc-400 uppercase">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {visibleItems.map(
            ({ label: itemLabel, href, icon: Icon, badge, children }) => {
              const hasChildren = Boolean(children?.length);
              const childIsActive =
                children?.some((child) => child.href === currentHref) ?? false;
              const isExpanded = expandedItems[itemLabel] ?? childIsActive;

              return (
                <SidebarMenuItem key={itemLabel}>
                  {hasChildren ? (
                    <SidebarMenuButton
                      isActive={childIsActive}
                      tooltip={itemLabel}
                      aria-expanded={isExpanded}
                      onClick={() => {
                        if (state === "collapsed" && !isMobile) {
                          navigate(href);
                          return;
                        }
                        setExpandedItems((current) => ({
                          ...current,
                          [itemLabel]: !isExpanded,
                        }));
                      }}
                      className="h-10 rounded-xl px-3 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 dark:data-[active=true]:bg-blue-950/50 dark:data-[active=true]:text-blue-300"
                    >
                      <Icon />
                      <span>{itemLabel}</span>
                      <ChevronDown
                        className={`ml-auto size-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </SidebarMenuButton>
                  ) : (
                    <SidebarMenuButton
                      render={<Link to={href} />}
                      onClick={closeMobileSidebar}
                      isActive={href === currentHref || href === pathname}
                      tooltip={itemLabel}
                      className="h-10 rounded-xl px-3 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 dark:data-[active=true]:bg-blue-950/50 dark:data-[active=true]:text-blue-300"
                    >
                      <Icon />
                      <span>{itemLabel}</span>
                    </SidebarMenuButton>
                  )}
                  {badge && (
                    <SidebarMenuBadge className="bg-blue-100 text-[9px] text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      {badge}
                    </SidebarMenuBadge>
                  )}
                  {hasChildren && isExpanded && (
                    <SidebarMenuSub>
                      {children?.map(
                        ({
                          label: childLabel,
                          href: childHref,
                          icon: ChildIcon,
                        }) => (
                          <SidebarMenuSubItem key={childHref}>
                            <SidebarMenuSubButton
                              render={<Link to={childHref} />}
                              onClick={closeMobileSidebar}
                              isActive={childHref === currentHref}
                              className="h-9 rounded-lg data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 dark:data-[active=true]:bg-blue-950/50 dark:data-[active=true]:text-blue-300"
                            >
                              <ChildIcon className="size-4" />
                              <span>{childLabel}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ),
                      )}
                    </SidebarMenuSub>
                  )}
                </SidebarMenuItem>
              );
            },
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function canOpenItem(item: NavigationItem) {
  const model = modelFromHref(item.href);
  return item.readOnly ? hasPermission(model, "get-all") : canAccessMenu(model);
}

function modelFromHref(href: string) {
  const path = href.split("?")[0].replace(/^\//, "");
  const aliases: Record<string, string> = {
    activities: "activities",
    "activity-items": "activity-items",
    attendances: "attendance-logs",
    "learning-groups": "learning-groups",
    "learning-resources": "learning-resources",
    quizzes: "quizzes",
    "quiz-sessions": "quiz-sessions",
    institutions: "institutions",
    users: "users",
    roles: "roles",
    announcements: "notifications",
    "subscription-plans": "subscription-plans",
    subscriptions: "subscriptions",
    invoices: "invoices",
    "invoice-payments": "invoice-payments",
  };
  return aliases[path] ?? path;
}
