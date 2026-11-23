/* MERIDIAN_TOOLS  meridian-tools.js: the family's tools for models, one list (3.0.00, pinned per app).

   Meridian's own actions, as OpenAI-style tools (the form llama-server takes with --jinja, the same form Chat's Model Lab
   tests): every model that can call tools gets the same list, in the same order (a fixed order keeps llama-server's prompt
   cache warm). A tool call is not run here: it becomes the block a model would otherwise write (```termux, ```file,
   ```build), so it runs through the one path that already exists, with its holds and checks, through Core:
     run_command    -> ```termux       Chat's Me mode / Run (destructive commands wait for the owner's tap)
     write_file     -> ```file <path>  checked in the sandbox, the old file backed up first
     build_program  -> ```build <lang> Parallel writes, tests and delivers it (Core opens Parallel: MeridianBus.work)
   Which models get the list is measured, not assumed: Chat's Model Lab tool test (right tool with exact arguments).

   MeridianTools.list()            the tools, OpenAI form
   MeridianTools.toBlocks(calls)   tool_calls from an answer -> the blocks, as text ("" when none is one of these)
   MeridianTools.names             the tool names */
(function (W) {
  "use strict";
  if (W.MeridianTools) return;
  var LANGS = ["python", "bash", "javascript", "typescript", "c", "cpp", "go", "rust", "lua", "ruby"];
  function fn(name, desc, props, req) { return { type: "function", function: { name: name, description: desc, parameters: { type: "object", properties: props, required: req } } }; }
  var LIST = [
    fn("run_command", "Run a shell command on the phone in Termux, as the owner. Its output comes back in the next message. Deleting, flashing, rebooting or pushing waits for the owner's tap.",
      { command: { type: "string", description: "the command, as typed in Termux" } }, ["command"]),
    fn("write_file", "Create or replace a file with its whole content. It is checked first (Python compiles, shell parses, JavaScript and JSON parse), the old file is backed up, and a failed check comes back to fix.",
      { path: { type: "string", description: "the file's path, ~/ for Termux's home" }, content: { type: "string", description: "the whole file" } }, ["path", "content"]),
    fn("build_program", "Have a whole program written, tested and delivered: Parallel writes it with its tests, runs them in its Sandbox, repairs what fails, saves the working program in Termux and sends the result back.",
      { language: { type: "string", enum: LANGS }, description: { type: "string", description: "what the program must do" } }, ["language", "description"])
  ];
  function args(c) {
    var a = c && c.arguments;
    if (typeof a === "string") { try { a = JSON.parse(a || "{}"); } catch (e) { a = null; } }
    return a && typeof a === "object" ? a : null;
  }
  /* a fence cannot hold its own closing backticks; such content is refused rather than broken */
  function clean(s) { s = String(s == null ? "" : s); return /```/.test(s) ? null : s.replace(/\s+$/, ""); }
  function toBlocks(calls) {
    var out = [];
    (Array.isArray(calls) ? calls : []).forEach(function (t) {
      var c = t && (t.function || t), a = args(c); if (!c || !a) return;
      if (c.name === "run_command") { var cmd = clean(a.command); if (cmd && cmd.trim()) out.push("```termux\n" + cmd.trim() + "\n```"); }
      else if (c.name === "write_file") { var p = String(a.path || "").trim(), body = clean(a.content); if (p && !/\s/.test(p) && body != null) out.push("```file " + p + "\n" + body + "\n```"); }
      else if (c.name === "build_program") { var l = String(a.language || "").toLowerCase(), d = clean(a.description); if (LANGS.indexOf(l) >= 0 && d && d.trim()) out.push("```build " + l + "\n" + d.trim() + "\n```"); }
    });
    return out.join("\n\n");
  }
  W.MeridianTools = { list: function () { return JSON.parse(JSON.stringify(LIST)); }, toBlocks: toBlocks, names: LIST.map(function (t) { return t.function.name; }) };
})(window);
