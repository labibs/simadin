import { CrudWorkspace } from "../../crud-workspace";

export function AkademikMenu({ selectedResource, onResourceChange }: { selectedResource?: string; onResourceChange?: (resource: string) => void }) {
  return <CrudWorkspace section="akademik" title="Persiapan akademik" selectedResource={selectedResource} onResourceChange={onResourceChange} />;
}
