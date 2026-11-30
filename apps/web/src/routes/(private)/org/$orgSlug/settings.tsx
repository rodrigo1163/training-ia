import { createFileRoute } from "@tanstack/react-router";

import { OrganizationNameSection } from "./settings/-components/organization-name-section";
import { OrganizationLogoSection } from "./settings/-components/organization-logo/organization-logo-section";

export const Route = createFileRoute("/(private)/org/$orgSlug/settings")({
  head: () => ({ meta: [{ title: "Configurações da organização | Training IA" }] }),
  component: OrganizationSettingsPage,
});

function OrganizationSettingsPage() {
  const { activeOrganization } = Route.useRouteContext();
  const { orgSlug } = Route.useParams();

  return (
    <main className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Organização
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Configurações da organização
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gerencie os dados da sua organização.
        </p>
      </header>

      <div className="space-y-6">
        <OrganizationLogoSection
          logo={activeOrganization.logo}
          name={activeOrganization.name}
          orgSlug={orgSlug}
        />
        <OrganizationNameSection
          name={activeOrganization.name}
          organizationId={activeOrganization.id}
        />
      </div>
    </main>
  );
}
