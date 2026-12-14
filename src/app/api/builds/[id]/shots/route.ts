import { addShot, BuildError } from "@/lib/build-ops";
import { getUser } from "@/lib/auth";
import { allow } from "@/lib/ratelimit";
import { bearer, userForToken } from "@/lib/tokens";

export const maxDuration = 60;

/** Upload screenshots: multipart `file` (repeatable), optional `caption`, `cover=1`.
 *  Auth: session cookie, a full API token, or an upload ticket for this build. */
export async function POST(req: Request, { params }: RouteContext<"/api/builds/[id]/shots">) {
  const { id } = await params;
  const token = bearer(req);
  const user = token ? await userForToken(token, `upload:${id}`) : await getUser();
  if (!user) return Response.json({ error: "Not signed in, or the upload ticket expired. Ask for a new one." }, { status: 401 });
  if (!(await allow(`shots:${user.id}`, 60, 3600))) return Response.json({ error: "Upload limit reached (60 an hour). Try again later." }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Send multipart/form-data with a `file` field" }, { status: 400 });
  }
  const files = form.getAll("file").filter((f): f is File => f instanceof File);
  if (!files.length) return Response.json({ error: "No file. Use -F file=@path/to/image.png" }, { status: 400 });
  const caption = form.get("caption");
  const cover = form.get("cover") === "1" || form.get("cover") === "true";

  const shots = [];
  try {
    for (let i = 0; i < files.length; i++) {
      const buf = Buffer.from(await files[i].arrayBuffer());
      const s = await addShot(user.id, id, buf, { caption: files.length === 1 && typeof caption === "string" ? caption : null, cover: cover && i === 0 });
      shots.push({ id: s.id, url: s.url });
    }
  } catch (e) {
    if (e instanceof BuildError) return Response.json({ error: e.message, uploaded: shots }, { status: 400 });
    console.error(e);
    return Response.json({ error: "Image uploads aren't set up yet", uploaded: shots }, { status: 503 });
  }
  return Response.json({ ok: true, shots });
}
