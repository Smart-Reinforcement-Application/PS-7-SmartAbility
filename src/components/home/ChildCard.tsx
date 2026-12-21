import { Link } from "react-router-dom";
import type { Child } from "../../types/child";
import { Companion } from "../world/World";
import { childWorld, STAGE_NAMES } from "../world/worldSettings";

export default function ChildCard({ child, onEdit }: { child: Child; onEdit: () => void }) {
  const world = childWorld(child);
  return <article className="explorer-entry">
    <Link className="explorer-portal" to={'/child/' + child.id}>
      <span className="profile-seal" style={{borderColor:world.accent}}><Companion animal={world.companion}/></span>
      <span className="profile-name"><strong>{child.name}</strong><span>{STAGE_NAMES[world.stage]} · {world.count} stickers · {child.badges?.length ?? 0} badges</span>
        <span className="profile-destination">Play <span aria-hidden="true">→</span></span></span>
    </Link><button type="button" className="edit-profile" aria-label={'Edit ' + child.name + '’s profile'} onClick={onEdit}>Edit profile</button>
  </article>;
}
