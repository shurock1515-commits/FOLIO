import { fresh, type Library } from "./model";
export async function connect() {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
    import.meta.env;
  if (!url && !key)
    return {
      initial: JSON.parse(localStorage.getItem("folio") || "null") || fresh(),
      save: (state: Library) =>
        localStorage.setItem("folio", JSON.stringify(state)),
    };
  const { createClient } = await import("@supabase/supabase-js");
  const db = createClient(url, key);
  const session = await db.auth.getSession();
  if (session.error) throw session.error;
  const owner =
    session.data.session?.user.id ||
    (await db.auth.signInAnonymously()).data.user?.id;
  if (!owner) throw Error();
  const { data, error } = await db
    .from("libraries")
    .select("library")
    .eq("owner", owner)
    .maybeSingle();
  if (error) throw error;
  const draft = "folio-" + owner;
  let timer: number,
    queue = Promise.resolve();
  return {
    initial:
      JSON.parse(localStorage.getItem(draft) || "null") ||
      data?.library ||
      fresh(),
    save: (library: Library, status: (s: string) => void) => {
      const serialized = JSON.stringify(library);
      localStorage.setItem(draft, serialized);
      status("同期待ち");
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        queue = queue
          .then(async () => {
            const result = await db
              .from("libraries")
              .upsert({ owner, library });
            if (result.error) throw result.error;
            if (localStorage.getItem(draft) === serialized) {
              localStorage.removeItem(draft);
              status("同期済み");
            }
          })
          .catch(() => status("端末に保存・再読込で再同期"));
      }, 500);
    },
  };
}
