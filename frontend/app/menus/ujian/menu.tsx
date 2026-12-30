import { CrudWorkspace } from "../../crud-workspace";

export function UjianMenu({ selectedResource, onResourceChange }: { selectedResource?: string; onResourceChange?: (resource: string) => void }) {
  return <CrudWorkspace section="ujian" title="Bank soal" selectedResource={selectedResource} onResourceChange={onResourceChange} />;
}
