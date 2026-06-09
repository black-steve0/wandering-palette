// Server-side function registry — mirrors the Python FUNCTIONS dict pattern.
// JS on the client calls /api/call/<fnName> with a JSON body; this dispatches.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

type Fn = (body: any) => Promise<any> | any;

// ---------- BLOG ----------
const listPosts: Fn = async () => {
  const { data, error } = await supabaseAdmin
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { posts: data };
};

const createPost: Fn = async (body) => {
  const title = String(body?.title ?? "").trim();
  if (!title) throw new Error("title required");
  const content = String(body?.content ?? "");
  const mood = body?.mood ? String(body.mood) : null;
  const { data, error } = await supabaseAdmin
    .from("blog_posts")
    .insert({ title, content, mood })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return { post: data };
};

const deletePost: Fn = async (body) => {
  const id = String(body?.id ?? "");
  if (!id) throw new Error("id required");
  const { error } = await supabaseAdmin.from("blog_posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
};

// ---------- TODO ----------
const listTodos: Fn = async () => {
  const { data, error } = await supabaseAdmin
    .from("todos")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return { todos: data };
};

const createTodo: Fn = async (body) => {
  const text = String(body?.text ?? "").trim();
  if (!text) throw new Error("text required");
  const { data, error } = await supabaseAdmin
    .from("todos")
    .insert({ text })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return { todo: data };
};

const toggleTodo: Fn = async (body) => {
  const id = String(body?.id ?? "");
  const done = Boolean(body?.done);
  if (!id) throw new Error("id required");
  const { error } = await supabaseAdmin.from("todos").update({ done }).eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
};

const deleteTodo: Fn = async (body) => {
  const id = String(body?.id ?? "");
  if (!id) throw new Error("id required");
  const { error } = await supabaseAdmin.from("todos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
};

// ---------- PORTFOLIO ----------
const listPortfolio: Fn = async () => {
  const { data, error } = await supabaseAdmin
    .from("portfolio_items")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { items: data };
};

const createPortfolio: Fn = async (body) => {
  const title = String(body?.title ?? "").trim();
  if (!title) throw new Error("title required");
  const description = String(body?.description ?? "");
  const url = body?.url ? String(body.url) : null;
  const tag = body?.tag ? String(body.tag) : null;
  const { data, error } = await supabaseAdmin
    .from("portfolio_items")
    .insert({ title, description, url, tag })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return { item: data };
};

const deletePortfolio: Fn = async (body) => {
  const id = String(body?.id ?? "");
  if (!id) throw new Error("id required");
  const { error } = await supabaseAdmin.from("portfolio_items").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
};

// ---------- MAP ----------
const listCountryColors: Fn = async () => {
  const { data: colors, error } = await supabaseAdmin
    .from("country_colors")
    .select("*");
  if (error) throw new Error(error.message);
  const { data: meta } = await supabaseAdmin
    .from("map_meta")
    .select("title")
    .eq("id", 1)
    .single();
  return { colors, title: meta?.title ?? "my world" };
};

const setCountryColor: Fn = async (body) => {
  const country_code = String(body?.country_code ?? "").trim();
  const color = String(body?.color ?? "").trim();
  if (!country_code || !color) throw new Error("country_code and color required");
  const { error } = await supabaseAdmin
    .from("country_colors")
    .upsert({ country_code, color, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return { ok: true };
};

const clearCountryColor: Fn = async (body) => {
  const country_code = String(body?.country_code ?? "").trim();
  if (!country_code) throw new Error("country_code required");
  const { error } = await supabaseAdmin
    .from("country_colors")
    .delete()
    .eq("country_code", country_code);
  if (error) throw new Error(error.message);
  return { ok: true };
};

const setMapTitle: Fn = async (body) => {
  const title = String(body?.title ?? "").trim();
  if (!title) throw new Error("title required");
  const { error } = await supabaseAdmin
    .from("map_meta")
    .update({ title })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  return { ok: true };
};

// ---------- LANGUAGES ----------
const listLanguages: Fn = async () => {
  const { data, error } = await supabaseAdmin
    .from("languages")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return { languages: data };
};

const createLanguage: Fn = async (body) => {
  const name = String(body?.name ?? "").trim();
  if (!name) throw new Error("name required");
  const flag = body?.flag ? String(body.flag) : null;
  const notes = String(body?.notes ?? "");
  const { data, error } = await supabaseAdmin
    .from("languages")
    .insert({ name, flag, notes })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return { language: data };
};

const deleteLanguage: Fn = async (body) => {
  const id = String(body?.id ?? "");
  if (!id) throw new Error("id required");
  const { error } = await supabaseAdmin.from("languages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
};

const listEntries: Fn = async (body) => {
  const language_id = String(body?.language_id ?? "");
  if (!language_id) throw new Error("language_id required");
  const { data, error } = await supabaseAdmin
    .from("language_entries")
    .select("*")
    .eq("language_id", language_id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { entries: data };
};

const createEntry: Fn = async (body) => {
  const language_id = String(body?.language_id ?? "");
  const content = String(body?.content ?? "").trim();
  if (!language_id || !content) throw new Error("language_id and content required");
  const kind = String(body?.kind ?? "word");
  const translation = String(body?.translation ?? "");
  const note = String(body?.note ?? "");
  const { data, error } = await supabaseAdmin
    .from("language_entries")
    .insert({ language_id, kind, content, translation, note })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return { entry: data };
};

const deleteEntry: Fn = async (body) => {
  const id = String(body?.id ?? "");
  if (!id) throw new Error("id required");
  const { error } = await supabaseAdmin.from("language_entries").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const FUNCTIONS: Record<string, Fn> = {
  // blog
  listPosts,
  createPost,
  deletePost,
  // todo
  listTodos,
  createTodo,
  toggleTodo,
  deleteTodo,
  // portfolio
  listPortfolio,
  createPortfolio,
  deletePortfolio,
  // map
  listCountryColors,
  setCountryColor,
  clearCountryColor,
  setMapTitle,
  // languages
  listLanguages,
  createLanguage,
  deleteLanguage,
  listEntries,
  createEntry,
  deleteEntry,
};
