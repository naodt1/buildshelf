import { test } from "node:test";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { runtimeDbUrl } from "../src/lib/db-url.mjs";
import { invitePartner, changePartner, incomingInvites } from "../src/lib/collaboration";
import { saveBuild, removeBuild, logUpdate, BuildError } from "../src/lib/build-ops";
import { getBuild, getProfile, getExplore } from "../src/lib/build-queries";
import { TOOLS } from "../src/lib/mcp-tools";

test("one cofounder slot, consent, attribution and access boundaries", async () => {
  const url = runtimeDbUrl()?.url;
  assert.ok(url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname), "Use local Postgres only");
  const ids: string[] = [];
  const create = async () => {
    const user = await db.user.create({ data: { handle: "test-" + randomUUID() } });
    ids.push(user.id);
    return user;
  };
  try {
    const owner = await create();
    const partner = await create();
    const other = await create();
    const { id } = await saveBuild(owner.id, { title: "Test build" });
    const invite = async () => {
      await invitePartner(owner.id, id, "@" + partner.handle);
      return (await incomingInvites(partner.id))[0].id;
    };
    const list = () => TOOLS.find(t => t.name === "list_builds")!.run(partner, {}, { origin: "http://localhost" });
    await assert.rejects(invitePartner(owner.id, id, owner.handle), BuildError);
    await assert.rejects(invitePartner(other.id, id, partner.handle), BuildError);
    const first = await invite();
    await assert.rejects(invitePartner(owner.id, id, other.handle), BuildError);
    await assert.rejects(changePartner(other.id, first, "accept"), BuildError);
    await assert.rejects(changePartner(owner.id, first, "accept"), BuildError);
    assert.equal(await getBuild(id, partner.id), null);
    assert.ok(!(await list()).includes(id));
    await assert.rejects(saveBuild(partner.id, { title: "Denied" }, id), BuildError);
    await changePartner(owner.id, first, "cancel");
    await changePartner(partner.id, await invite(), "decline");
    const current = await invite();
    await assert.rejects(changePartner(partner.id, first, "accept"), BuildError);
    await changePartner(partner.id, current, "accept");
    assert.equal((await getBuild(id, partner.id))?.canEdit, true);
    assert.equal(await getBuild(id, other.id), null);
    assert.equal((await getProfile(partner.handle, null))?.builds.length, 0);
    assert.equal(JSON.parse(await list())[0].role, "cofounder");
    await assert.rejects(changePartner(other.id, current, "remove"), BuildError);
    await assert.rejects(removeBuild(partner.id, id), BuildError);
    await assert.rejects(saveBuild(partner.id, { visibility: "public" }, id), BuildError);
    await saveBuild(partner.id, { tagline: "Shared" }, id);
    await logUpdate(partner.id, id, "Joint progress");
    await saveBuild(owner.id, { visibility: "public" }, id);
    const page = await getBuild(id, null);
    assert.equal(page?.tagline, "Shared");
    assert.equal(page?.updates[0].author?.handle, partner.handle);
    for (const handle of [owner.handle, partner.handle]) {
      assert.equal((await getProfile(handle, null))?.builds[0].id, id);
      assert.equal((await getExplore({ q: handle }))[0].id, id);
    }
    await changePartner(partner.id, current, "leave");
    assert.equal((await getBuild(id, null))?.partner, null);
    await assert.rejects(logUpdate(partner.id, id, "Denied"), BuildError);
    const again = await invite();
    assert.equal((await getBuild(id, null))?.collaboration, null);
    assert.equal((await getExplore({ q: partner.handle })).length, 0);
    await changePartner(partner.id, again, "accept");
    await changePartner(owner.id, again, "remove");
    await assert.rejects(saveBuild(partner.id, { title: "Denied" }, id), BuildError);
  } finally {
    await db.user.deleteMany({ where: { id: { in: ids } } });
    await db.$disconnect();
  }
});
