"use client";

import React from "react";
import { SafetyProvider, useSafety } from "@frontend/components/SafetyProvider";
import { AppShell } from "@frontend/layouts/AppShell";
import { LandingOverview } from "@frontend/features/home/LandingOverview";
import { TsehayAssistant } from "@frontend/features/assistant/TsehayAssistant";
import { SupportDirectory } from "@frontend/features/resources/SupportDirectory";
import { SafetyPlanner } from "@frontend/features/safety-planner/SafetyPlanner";
import { PrivateReportingForm } from "@frontend/features/reporting/PrivateReportingForm";
import { EducationCenter } from "@frontend/features/education/EducationCenter";
import { PrivacyLimitsView } from "@frontend/features/privacy/PrivacyLimitsView";

function WorkspaceRouter() {
  const { activeTab } = useSafety();

  if (activeTab === "assistant") return <TsehayAssistant />;
  if (activeTab === "directory") return <SupportDirectory />;
  if (activeTab === "planner") return <SafetyPlanner />;
  if (activeTab === "report") return <PrivateReportingForm defaultMode="survivor" />;
  if (activeTab === "neighbor") return <PrivateReportingForm defaultMode="bystander" />;
  if (activeTab === "learn") return <EducationCenter />;
  if (activeTab === "privacy") return <PrivacyLimitsView />;
  return <LandingOverview />;
}

export default function HomePage() {
  return (
    <SafetyProvider>
      <AppShell>
        <WorkspaceRouter />
      </AppShell>
    </SafetyProvider>
  );
}
