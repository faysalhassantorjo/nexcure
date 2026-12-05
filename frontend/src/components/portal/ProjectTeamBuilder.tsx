import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import { ProjectRoleType, Researcher } from '@/src/types/research';
import { ProjectTeamMemberDraft } from '@/src/hooks/useLabData';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { Button } from '@/src/components/common/Button';

interface ProjectTeamBuilderProps {
  researchers: Researcher[];
  value: ProjectTeamMemberDraft[];
  onChange: (next: ProjectTeamMemberDraft[]) => void;
}

const ROLE_OPTIONS: ProjectRoleType[] = [
  'Principal Investigator',
  'Research Lead',
  'Contributor',
  'Advisor',
];

export function ProjectTeamBuilder({
  researchers,
  value,
  onChange,
}: ProjectTeamBuilderProps) {
  const assignedIds = useMemo(() => new Set(value.map((m) => m.researcherId)), [value]);

  const availableResearchers = useMemo(
    () => researchers.filter((r) => !assignedIds.has(r.id)),
    [researchers, assignedIds]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<ProjectRoleType>('Contributor');
  const [taskInput, setTaskInput] = useState('');

  // Ensure selectedId always points to a valid unassigned researcher if one exists
  const effectiveSelectedId =
    selectedId && availableResearchers.some((r) => r.id === selectedId)
      ? selectedId
      : (availableResearchers[0]?.id ?? '');

  const handleAdd = () => {
    if (!effectiveSelectedId) return;
    const cleanTask =
      taskInput.trim() ||
      (selectedRole === 'Principal Investigator'
        ? 'Scientific direction and investigation oversight'
        : selectedRole === 'Research Lead'
          ? 'Technical pipeline lead and empirical validation'
          : selectedRole === 'Advisor'
            ? 'Advisory methodology and external review'
            : 'Research implementation and experimental evaluation');

    onChange([
      ...value,
      {
        researcherId: effectiveSelectedId,
        role: selectedRole,
        task: cleanTask,
      },
    ]);
    setTaskInput('');
    setSelectedId('');
  };

  const handleUpdateMember = (
    researcherId: string,
    patch: Partial<ProjectTeamMemberDraft>
  ) => {
    onChange(
      value.map((m) => (m.researcherId === researcherId ? { ...m, ...patch } : m))
    );
  };

  const handleRemoveMember = (researcherId: string) => {
    onChange(value.filter((m) => m.researcherId !== researcherId));
  };

  return (
    <div className="border border-[#E3E7E3] rounded-[10px] bg-[#FAFBF9] p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E3E7E3]">
        <div>
          <h3 className="text-sm font-medium text-[#28312D] inline-flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#24352F]" />
            <span>Research Team &amp; Member Tasks ({value.length})</span>
          </h3>
          <p className="text-xs text-[#69736D] mt-0.5">
            Add 5–6+ researchers to this project and specify each member&rsquo;s role and task.
          </p>
        </div>
      </div>

      {/* Add Researcher Row */}
      {availableResearchers.length > 0 ? (
        <div className="bg-white border border-[#E3E7E3] rounded-[8px] p-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-medium text-[#69736D] mb-1">
                Select Researcher
              </label>
              <select
                value={effectiveSelectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full h-9 px-2.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-xs text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              >
                {availableResearchers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.professionalTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-[#69736D] mb-1">
                Project Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as ProjectRoleType)}
                className="w-full h-9 px-2.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-xs text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 flex items-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAdd}
                className="w-full h-9"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#69736D] mb-1">
              Task / Workstream for Selected Researcher
            </label>
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAdd();
                }
              }}
              placeholder="e.g., Cohort data harmonization & subgroup calibration benchmark"
              className="w-full h-9 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-xs text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#69736D]">
          All researchers in the directory are currently assigned to this project.
        </p>
      )}

      {/* Current Staged Team List */}
      {value.length === 0 ? (
        <p className="text-xs text-[#8C3B3B]">
          Add at least one researcher to lead or contribute to this project.
        </p>
      ) : (
        <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {value.map((member) => {
            const person = researchers.find((r) => r.id === member.researcherId);
            if (!person) return null;
            return (
              <div
                key={member.researcherId}
                className="bg-white border border-[#E3E7E3] rounded-[8px] p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
              >
                <div className="sm:col-span-4 flex items-center gap-2.5 min-w-0">
                  <ResearcherPortrait researcher={person} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#28312D] truncate">{person.name}</p>
                    <p className="text-[11px] text-[#69736D] truncate">
                      {person.professionalTitle}
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <select
                    aria-label={`Role for ${person.name}`}
                    value={member.role}
                    onChange={(e) =>
                      handleUpdateMember(member.researcherId, {
                        role: e.target.value as ProjectRoleType,
                      })
                    }
                    className="w-full h-8 px-2 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-xs text-[#28312D]"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <input
                    type="text"
                    aria-label={`Task for ${person.name}`}
                    value={member.task}
                    onChange={(e) =>
                      handleUpdateMember(member.researcherId, { task: e.target.value })
                    }
                    placeholder="Assigned project task..."
                    className="w-full h-8 px-2.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-xs text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member.researcherId)}
                    aria-label={`Remove ${person.name} from team`}
                    className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] rounded-[6px] hover:bg-[#F5EBEB] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
