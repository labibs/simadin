import { CrudWorkspace } from "../../crud-workspace";

export function NilaiMenu({ selectedResource, onResourceChange, userRoles = ["admin_yayasan"], academicYearId = "" }: { selectedResource?: string; onResourceChange?: (resource: string) => void; userRoles?: string[]; academicYearId?: string }) {
  return <CrudWorkspace section="evaluasi" title="Ujian & penilaian" selectedResource={selectedResource} onResourceChange={onResourceChange} userRoles={userRoles} academicYearId={academicYearId} />;
}
