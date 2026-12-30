import { CrudWorkspace } from "../../crud-workspace";

export function RaporMenu({ selectedResource, onResourceChange }: { selectedResource?: string; onResourceChange?: (resource: string) => void }) {
  return <CrudWorkspace section="rapor" title="Rapor" selectedResource={selectedResource} onResourceChange={onResourceChange} />;
}
