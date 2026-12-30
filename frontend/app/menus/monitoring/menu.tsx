import { CrudWorkspace } from "../../crud-workspace";

export function MonitoringMenu({ selectedResource, onResourceChange }: { selectedResource?: string; onResourceChange?: (resource: string) => void }) {
  return <CrudWorkspace section="rapor" title="Monitoring rapor" selectedResource={selectedResource} onResourceChange={onResourceChange} />;
}
