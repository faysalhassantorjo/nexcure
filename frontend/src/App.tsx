import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LabDataProvider } from '@/src/hooks/useLabData';
import { ToastProvider } from '@/src/components/common/Toast';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { HomePage } from '@/src/pages/home/HomePage';
import { ResearchAreasPage } from '@/src/pages/research/ResearchAreasPage';
import { ResearchAreaDetailPage } from '@/src/pages/research/ResearchAreaDetailPage';
import { ProjectsPage } from '@/src/pages/projects/ProjectsPage';
import { ProjectDetailPage } from '@/src/pages/projects/ProjectDetailPage';
import { ResearchersPage } from '@/src/pages/researchers/ResearchersPage';
import { ResearcherProfilePage } from '@/src/pages/researchers/ResearcherProfilePage';
import { OrganizationPage } from '@/src/pages/organization/OrganizationPage';
import { PublicationsPage } from '@/src/pages/publications/PublicationsPage';
import { AboutPage } from '@/src/pages/about/AboutPage';
import { ContactPage } from '@/src/pages/contact/ContactPage';
import { PortalLayout } from '@/src/pages/portal/PortalLayout';
import { PortalOverviewPage } from '@/src/pages/portal/PortalOverviewPage';
import { PortalProjectsPage } from '@/src/pages/portal/PortalProjectsPage';
import { PortalProjectManagePage } from '@/src/pages/portal/PortalProjectManagePage';
import { PortalResearchersPage } from '@/src/pages/portal/PortalResearchersPage';
import { PortalOrganizationalRolesPage } from '@/src/pages/portal/PortalOrganizationalRolesPage';
import { PortalProfilePage } from '@/src/pages/portal/PortalProfilePage';
import { PortalChangePasswordPage } from '@/src/pages/portal/PortalChangePasswordPage';
import { PortalPublicationsPage } from '@/src/pages/portal/PortalPublicationsPage';
import {
  PortalResearchAreasPage,
  PortalSettingsPage,
} from '@/src/pages/portal/PortalSubPages';
import { LoginPage } from '@/src/pages/auth/LoginPage';
import { RegisterPage } from '@/src/pages/auth/RegisterPage';

export default function App() {
  return (
    <ToastProvider>
      <LabDataProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/research" element={<ResearchAreasPage />} />
              <Route path="/research/:slug" element={<ResearchAreaDetailPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/researchers" element={<ResearchersPage />} />
              <Route path="/researchers/:slug" element={<ResearcherProfilePage />} />
              <Route path="/organization" element={<OrganizationPage />} />
              <Route path="/publications" element={<PublicationsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route path="/portal" element={<PortalLayout />}>
              <Route index element={<PortalOverviewPage />} />
              <Route path="projects" element={<PortalProjectsPage />} />
              <Route path="projects/:id" element={<PortalProjectManagePage />} />
              <Route path="research-areas" element={<PortalResearchAreasPage />} />
              <Route path="researchers" element={<PortalResearchersPage />} />
              <Route path="organizational-roles" element={<PortalOrganizationalRolesPage />} />
              <Route path="publications" element={<PortalPublicationsPage />} />
              <Route path="profile" element={<PortalProfilePage />} />
              <Route path="change-password" element={<PortalChangePasswordPage />} />
              <Route path="settings" element={<PortalSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LabDataProvider>
    </ToastProvider>
  );
}
