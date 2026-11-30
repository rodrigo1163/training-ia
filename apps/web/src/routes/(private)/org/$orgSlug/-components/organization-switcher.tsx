import { useMutation } from "@tanstack/react-query";
import {
  getRouteApi,
  useMatchRoute,
  useNavigate,
} from "@tanstack/react-router";
import { ChevronsUpDownIcon, ListIcon, PlusIcon } from "lucide-react";

import { ButtonSpinner } from "@/components/button-spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@training-ia/ui/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@training-ia/ui/components/ui/sidebar";
import { toast } from "@training-ia/ui/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { OrganizationAvatar } from "./organization-avatar";

const organizationRouteApi = getRouteApi("/(private)/org/$orgSlug");
const MAX_VISIBLE_ORGANIZATIONS = 3;

export function OrganizationSwitcher() {
  const { isMobile } = useSidebar();
  const { activeOrganization, organizations } =
    organizationRouteApi.useRouteContext();
  const navigate = useNavigate();
  const matchRoute = useMatchRoute();
  const { orgSlug } = organizationRouteApi.useParams();
  const previewOrganizations = [
    activeOrganization,
    ...organizations.filter(
      (organization) => organization.id !== activeOrganization.id,
    ),
  ].slice(0, MAX_VISIBLE_ORGANIZATIONS);

  const switchOrganizationMutation = useMutation({
    mutationFn: async (organization: (typeof organizations)[number]) => {
      const result = await authClient.organization.setActive({
        organizationId: organization.id,
      });

      if (result.error) {
        throw new Error(
          result.error.message ?? "Não foi possível trocar de organização.",
        );
      }

      return organization;
    },
    onSuccess: async (organization) => {
      const isBots = Boolean(
        matchRoute({
          to: "/org/$orgSlug/bots",
          params: { orgSlug },
          fuzzy: true,
        }),
      );

      await navigate({
        to: isBots ? "/org/$orgSlug/bots" : "/org/$orgSlug/dashboard",
        params: { orgSlug: organization.slug },
      });
    },
    onError: (error) => {
      toast.add({
        title: error.message,
        type: "error",
      });
    },
  });

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <OrganizationAvatar
                className="size-8 rounded-full"
                image={activeOrganization.logo}
                name={activeOrganization.name}
              />
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {activeOrganization.name}
                </span>
                <span className="truncate text-xs">
                  {activeOrganization.slug}
                </span>
              </div>
              <ChevronsUpDownIcon className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Organizações
            </DropdownMenuLabel>
            {previewOrganizations.map((organization) => (
              <DropdownMenuItem
                key={organization.id}
                className="cursor-pointer gap-2 p-2"
                disabled={
                  switchOrganizationMutation.isPending ||
                  organization.id === activeOrganization.id
                }
                onSelect={() => switchOrganizationMutation.mutate(organization)}
              >
                <OrganizationAvatar
                  className="size-6 rounded-md border"
                  image={organization.logo}
                  name={organization.name}
                />
                {organization.name}
                {switchOrganizationMutation.isPending &&
                  switchOrganizationMutation.variables?.id ===
                    organization.id && <ButtonSpinner />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer gap-2 p-2"
              onSelect={() => navigate({ to: "/organizations" })}
            >
              <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                <ListIcon className="size-4" />
              </div>
              <div className="font-medium text-muted-foreground">
                Organizações
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2 p-2"
              onSelect={() => navigate({ to: "/create-organization" })}
            >
              <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                <PlusIcon className="size-4" />
              </div>
              <div className="font-medium text-muted-foreground">
                Adicionar organização
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
