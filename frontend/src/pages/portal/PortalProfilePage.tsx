import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Researcher } from '@/src/types/research';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

export function PortalProfilePage() {
  const {
    currentUser,
    getActiveAssignmentsForResearcher,
    getProjectsForResearcher,
    getResearchAreaById,
    updateResearcherProfile,
  } = useLabData();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [biography, setBiography] = useState(currentUser.biography);
  const [interestsText, setInterestsText] = useState(currentUser.researchInterests.join(', '));
  const [expertiseText, setExpertiseText] = useState(currentUser.expertise.join(', '));
  const [avatarTone, setAvatarTone] = useState<Researcher['avatarTone']>(currentUser.avatarTone);
  const [orcid, setOrcid] = useState(currentUser.links.orcid ?? '');
  const [googleScholar, setGoogleScholar] = useState(currentUser.links.googleScholar ?? '');
  const [researchGate, setResearchGate] = useState(currentUser.links.researchGate ?? '');
  const [semanticScholar, setSemanticScholar] = useState(currentUser.links.semanticScholar ?? '');
  const [github, setGithub] = useState(currentUser.links.github ?? '');
  const [linkedin, setLinkedin] = useState(currentUser.links.linkedin ?? '');
  const [website, setWebsite] = useState(currentUser.links.website ?? '');
  const [cvUrl, setCvUrl] = useState(currentUser.links.cvUrl ?? '');
  const [educationDegree, setEducationDegree] = useState(
    currentUser.education[0]?.degree ?? ''
  );
  const [educationField, setEducationField] = useState(currentUser.education[0]?.field ?? '');
  const [educationInst, setEducationInst] = useState(
    currentUser.education[0]?.institution ?? ''
  );
  const [educationYear, setEducationYear] = useState(
    String(currentUser.education[0]?.year ?? 2020)
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setBiography(currentUser.biography);
    setInterestsText(currentUser.researchInterests.join(', '));
    setExpertiseText(currentUser.expertise.join(', '));
    setAvatarTone(currentUser.avatarTone);
    setOrcid(currentUser.links.orcid ?? '');
    setGoogleScholar(currentUser.links.googleScholar ?? '');
    setResearchGate(currentUser.links.researchGate ?? '');
    setSemanticScholar(currentUser.links.semanticScholar ?? '');
    setGithub(currentUser.links.github ?? '');
    setLinkedin(currentUser.links.linkedin ?? '');
    setWebsite(currentUser.links.website ?? '');
    setCvUrl(currentUser.links.cvUrl ?? '');
    setEducationDegree(currentUser.education[0]?.degree ?? '');
    setEducationField(currentUser.education[0]?.field ?? '');
    setEducationInst(currentUser.education[0]?.institution ?? '');
    setEducationYear(String(currentUser.education[0]?.year ?? 2020));
    setIsEditing(false);
    setErrorMsg(null);
  }, [currentUser]);

  const activeAssignments = getActiveAssignmentsForResearcher(currentUser.id);
  const projectRoles = getProjectsForResearcher(currentUser.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (biography.trim().length < 20) {
      setErrorMsg('Biography must contain at least 20 characters.');
      return;
    }
    const parsedInterests = interestsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedExpertise = expertiseText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsedInterests.length === 0) {
      setErrorMsg('Provide at least one research interest separated by commas.');
      return;
    }

    const updatedEducation = [...currentUser.education];
    if (educationDegree.trim() && educationInst.trim()) {
      updatedEducation[0] = {
        degree: educationDegree.trim(),
        field: educationField.trim() || 'Scientific Research',
        institution: educationInst.trim(),
        year: Number(educationYear) || 2020,
      };
    }

    updateResearcherProfile(currentUser.id, {
      biography: biography.trim(),
      researchInterests: parsedInterests,
      expertise: parsedExpertise,
      avatarTone,
      education: updatedEducation,
      links: {
        orcid: orcid.trim() || undefined,
        googleScholar: googleScholar.trim() || undefined,
        researchGate: researchGate.trim() || undefined,
        semanticScholar: semanticScholar.trim() || undefined,
        github: github.trim() || undefined,
        linkedin: linkedin.trim() || undefined,
        website: website.trim() || undefined,
        cvUrl: cvUrl.trim() || undefined,
      },
    });

    setErrorMsg(null);
    setIsEditing(false);
    showToast({
      variant: 'success',
      title: 'Profile updated',
      description: 'Your portfolio links and details are now updated across the directory.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#28312D]">My Research Portfolio</h1>
          <p className="text-sm text-[#69736D] mt-1">
            Maintain your scientific biography, interests, credentials, and all public portfolio links.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/researchers/${currentUser.slug}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E3E7E3] rounded-[8px] text-[#28312D] hover:bg-[#F0F2EF]"
          >
            <span>Public Portfolio</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          {!isEditing && (
            <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Profile Form / View */}
        <section className="lg:col-span-8 bg-white border border-[#E3E7E3] rounded-[12px] p-6">
          <div className="flex items-center gap-4 pb-6 border-b border-[#E3E7E3]">
            <ResearcherPortrait
              researcher={{ ...currentUser, avatarTone }}
              size="lg"
            />
            <div>
              <h2 className="text-xl font-medium text-[#28312D]">{currentUser.name}</h2>
              <p className="text-sm text-[#69736D]">{currentUser.professionalTitle}</p>
              <p className="text-xs text-[#8A928D] mt-1">{currentUser.email}</p>
            </div>
          </div>

          {!isEditing ? (
            <div className="pt-6 space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2">
                  Biography
                </h3>
                <p className="text-sm text-[#28312D] leading-relaxed">{currentUser.biography}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E3E7E3]">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2">
                    Research Interests
                  </h3>
                  <p className="text-sm text-[#28312D]">
                    {currentUser.researchInterests.join(' · ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2">
                    Expertise
                  </h3>
                  <p className="text-sm text-[#69736D]">{currentUser.expertise.join(' · ')}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-[#E3E7E3]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2">
                  Education
                </h3>
                <ul className="space-y-2">
                  {currentUser.education.map((edu, i) => (
                    <li key={i} className="text-sm text-[#28312D]">
                      {edu.degree} in {edu.field} — {edu.institution} ({edu.year})
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-[#E3E7E3]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2">
                  Portfolio &amp; Academic Links
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#69736D]">
                  <p className="truncate">ORCID: {currentUser.links.orcid || '—'}</p>
                  <p className="truncate">Google Scholar: {currentUser.links.googleScholar || '—'}</p>
                  <p className="truncate">ResearchGate: {currentUser.links.researchGate || '—'}</p>
                  <p className="truncate">Semantic Scholar: {currentUser.links.semanticScholar || '—'}</p>
                  <p className="truncate">GitHub: {currentUser.links.github || '—'}</p>
                  <p className="truncate">LinkedIn: {currentUser.links.linkedin || '—'}</p>
                  <p className="truncate">Website: {currentUser.links.website || '—'}</p>
                  <p className="truncate">CV URL: {currentUser.links.cvUrl || '—'}</p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="pt-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-[#28312D] mb-1">
                  Portrait Plate Tone
                </label>
                <select
                  value={avatarTone}
                  onChange={(e) => setAvatarTone(e.target.value as Researcher['avatarTone'])}
                  className="w-full sm:w-64 h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                >
                  <option value="forest">Deep Forest Green</option>
                  <option value="sage">Muted Sage</option>
                  <option value="stone">Warm Limestone</option>
                  <option value="slate">Mineral Slate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#28312D] mb-1">
                  Scientific Biography
                </label>
                <textarea
                  rows={4}
                  value={biography}
                  onChange={(e) => setBiography(e.target.value)}
                  className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Research Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={interestsText}
                    onChange={(e) => setInterestsText(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Methods &amp; Expertise (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={expertiseText}
                    onChange={(e) => setExpertiseText(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">Degree</label>
                  <input
                    type="text"
                    value={educationDegree}
                    onChange={(e) => setEducationDegree(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">Field</label>
                  <input
                    type="text"
                    value={educationField}
                    onChange={(e) => setEducationField(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Institution
                  </label>
                  <input
                    type="text"
                    value={educationInst}
                    onChange={(e) => setEducationInst(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">Year</label>
                  <input
                    type="number"
                    value={educationYear}
                    onChange={(e) => setEducationYear(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">ORCID URL</label>
                  <input
                    type="url"
                    value={orcid}
                    onChange={(e) => setOrcid(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Google Scholar URL
                  </label>
                  <input
                    type="url"
                    value={googleScholar}
                    onChange={(e) => setGoogleScholar(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    ResearchGate URL
                  </label>
                  <input
                    type="url"
                    value={researchGate}
                    onChange={(e) => setResearchGate(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Semantic Scholar URL
                  </label>
                  <input
                    type="url"
                    value={semanticScholar}
                    onChange={(e) => setSemanticScholar(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Personal / Lab Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28312D] mb-1">
                    Curriculum Vitae (CV URL)
                  </label>
                  <input
                    type="url"
                    value={cvUrl}
                    onChange={(e) => setCvUrl(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
                  />
                </div>
              </div>

              {errorMsg && <p className="text-xs text-[#8C3B3B]">{errorMsg}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setIsEditing(false);
                    setErrorMsg(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Read-only Assigned Roles */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden divide-y divide-[#E3E7E3]">
            <div className="px-5 py-3.5 bg-[#F6F7F5] flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#28312D]">Access &amp; Assignments</h2>
              <span className="text-[11px] text-[#69736D] whitespace-nowrap">Read-only</span>
            </div>

            <div className="px-5 py-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h3 className="text-xs font-semibold text-[#69736D]">System Role</h3>
                <span className="text-[11px] text-[#8A928D] whitespace-nowrap">
                  Managed by Admin
                </span>
              </div>
              <p className="text-sm font-semibold text-[#24352F]">{currentUser.systemGroup}</p>
              <p className="text-xs text-[#69736D] mt-1 leading-relaxed">
                {currentUser.systemGroup === 'Admin'
                  ? 'Full authority over domains, projects, publications, and user groups.'
                  : currentUser.systemGroup === 'Researchers'
                  ? 'Can create domains and projects, lead teams, and publish outputs.'
                  : 'Browse research records, edit personal profile, and request project access.'}
              </p>
            </div>

            <div className="px-5 py-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-semibold text-[#69736D]">Organizational Roles</h3>
                <span className="text-xs font-mono tabular-nums text-[#8A928D]">
                  {activeAssignments.length}
                </span>
              </div>
              {activeAssignments.length === 0 ? (
                <p className="text-xs text-[#69736D]">No active formal role assignments.</p>
              ) : (
                <ul className="divide-y divide-[#E3E7E3]">
                  {activeAssignments.map((a) => {
                    const div = a.divisionAreaId ? getResearchAreaById(a.divisionAreaId) : undefined;
                    return (
                      <li key={a.id} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="text-sm font-medium text-[#28312D]">{a.role.title}</p>
                        <p className="text-xs text-[#69736D] mt-0.5 tabular-nums">
                          {div ? `${div.shortTitle} · ` : ''}Since {a.startDate}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="px-5 py-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-semibold text-[#69736D]">Project Assignments</h3>
                <span className="text-xs font-mono tabular-nums text-[#8A928D]">
                  {projectRoles.length}
                </span>
              </div>
              {projectRoles.length === 0 ? (
                <p className="text-xs text-[#69736D]">No active project assignments.</p>
              ) : (
                <ul className="divide-y divide-[#E3E7E3]">
                  {projectRoles.map(({ project, role, task }) => (
                    <li key={project.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono tabular-nums text-xs text-[#69736D]">
                          {project.code}
                        </span>
                        <StatusBadge status={project.status} />
                      </div>
                      <Link
                        to={`/portal/projects/${project.id}`}
                        className="block text-sm font-medium text-[#28312D] hover:text-[#24352F] hover:underline leading-snug"
                      >
                        {project.title}
                      </Link>
                      <dl className="grid grid-cols-[46px_1fr] gap-x-2 gap-y-1 text-xs pt-0.5">
                        <dt className="text-[#8A928D]">Role</dt>
                        <dd className="font-medium text-[#24352F]">{role}</dd>
                        <dt className="text-[#8A928D]">Scope</dt>
                        <dd className="text-[#69736D] leading-relaxed">{task}</dd>
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
