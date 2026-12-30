import { CrudWorkspace } from "../../crud-workspace";

export function DataMenu({ selectedResource, onResourceChange }: { selectedResource?: string; onResourceChange?: (resource: string) => void }) {
  return <CrudWorkspace section="data" title="Data santri & guru" selectedResource={selectedResource} onResourceChange={onResourceChange} />;
}
