import { CrudWorkspace } from "../../crud-workspace";

export function NilaiMenu({ selectedResource, onResourceChange, userRoles = ["admin_yayasan"] }: { selectedResource?: string; onResourceChange?: (resource: string) => void; userRoles?: string[] }) {
  return <CrudWorkspace section="evaluasi" title="Ujian & penilaian" selectedResource={selectedResource} onResourceChange={onResourceChange} userRoles={userRoles} />;
}
