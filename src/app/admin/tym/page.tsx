import { requireManager } from '@/lib/auth';
import { db } from '@/lib/db';
import { teamSelect } from '@/lib/team-validation';
import { TeamManager } from '@/components/team-manager';
export default async function TeamPage() {
  const actor = await requireManager();
  const members = await db.admin.findMany({
    select: teamSelect,
    orderBy: [{ active: 'desc' }, { createdAt: 'asc' }],
  });
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">LIDÉ A SPOLUPRÁCE</p>
          <h1>Váš tým.</h1>
          <p>Každý má své přihlášení. Poptávky řešíte společně.</p>
        </div>
      </div>
      <TeamManager members={members} actorId={actor.id} />
    </>
  );
}
