import {
  pythonLanguage,
  completeFromList,
  ifNotIn,
  EditorState,
  Compartment,
  keymap,
  history,
  historyKeymap,
  defaultKeymap,
  indentWithTab,
  indentOnInput,
  foldGutter,
  foldKeymap,
  dropCursor,
  rectangularSelection,
  tooltips,
  autocompletion,
  acceptCompletion,
  completionKeymap,
  closeBrackets,
  closeBracketsKeymap,
  search,
  searchKeymap,
  highlightSelectionMatches,
  closeSearchPanel,
  openSearchPanel,
  setDiagnostics,
  diagnosticCount,
  setDiagnosticsEffect,
  nextDiagnostic,
} from "../../vendor/codemirror/editor.js";
import { lang } from "./i18n.js";

const spanish = {
  Find: "Buscar",
  Replace: "Reemplazar",
  next: "Siguiente",
  previous: "Anterior",
  all: "Todas",
  "match case": "Mayúsculas",
  regexp: "Exp. regular",
  "by word": "Palabra",
  replace: "Reemplazar",
  "replace all": "Reemplazar todo",
  close: "Cerrar",
  "Go to line": "Ir a la línea",
  go: "Ir",
  "current match": "Coincidencia actual",
  "on line": "en la línea",
  "replaced $ matches": "$ coincidencias reemplazadas",
  "replaced match on line $": "Coincidencia reemplazada en la línea $",
  "folded code": "Código plegado",
  unfold: "Desplegar",
  to: "a",
  "Fold line": "Plegar línea",
  "Unfold line": "Desplegar línea",
  "Toggle code folding": "Alternar plegado",
  Completions: "Sugerencias",
};

const language = new Compartment();
const phrases = () => EditorState.phrases.of(lang === "es" ? spanish : {});

export function localize(view) {
  const reopen = !!view.dom.querySelector(".cm-search");
  if (reopen) closeSearchPanel(view);
  view.dispatch({ effects: language.reconfigure(phrases()) });
  if (reopen) openSearchPanel(view);
}

// lang-python provides builtins, local names and block snippets. Fill in the
// remaining keywords, including the ones used most often while writing tests.
const keywords =
  "and as assert async await break case continue del elif else except finally global in is lambda match nonlocal not or pass raise return with yield";
const keywordCompletion = ifNotIn(
  ["String", "FormatString", "Comment", "PropertyName"],
  completeFromList(
    keywords.split(" ").map((label) => ({ label, type: "keyword" })),
  ),
);

export const tools = () => [
  pythonLanguage.data.of({ autocomplete: keywordCompletion }),
  language.of(phrases()),
  history(),
  EditorState.allowMultipleSelections.of(true),
  rectangularSelection(),
  dropCursor(),
  indentOnInput(),
  closeBrackets(),
  foldGutter(),
  search({ top: true }),
  highlightSelectionMatches({ wholeWords: true }),
  tooltips({ parent: document.body }),
  autocompletion({
    defaultKeymap: false,
    activateOnTypingDelay: 180,
    interactionDelay: 0,
    maxRenderedOptions: 30,
  }),
  keymap.of([
    ...closeBracketsKeymap,
    ...completionKeymap,
    { key: "Tab", run: acceptCompletion },
    indentWithTab,
    ...searchKeymap,
    ...foldKeymap,
    { key: "F8", run: nextDiagnostic },
    // The application owns the run shortcut. CodeMirror normally inserts a line.
    ...defaultKeymap.filter((binding) => binding.key !== "Mod-Enter"),
    ...historyKeymap,
  ]),
  EditorState.transactionExtender.of((tr) =>
    tr.docChanged && diagnosticCount(tr.startState)
      ? { effects: setDiagnosticsEffect.of([]) }
      : null,
  ),
];

export function markIssues(view, issues) {
  const doc = view.state.doc;
  const markers = issues
    .filter((issue) => issue?.line > 0 && issue.line <= doc.lines)
    .map((issue) => {
      const line = doc.line(issue.line);
      return {
        from: line.from + line.text.search(/\S|$/),
        to: line.to,
        severity: "error",
        message: issue.message || issue.error || issue.name,
      };
    });
  if (markers.length || diagnosticCount(view.state))
    view.dispatch(setDiagnostics(view.state, markers));
}

export const editorShortcuts = [
  ["Tab / ⇧ Tab", "indent"],
  ["Esc → Tab", "escapeTab"],
  ["Ctrl Space", "suggest"],
  ["Mod F", "findCode"],
  ["Mod D", "selectNext"],
  ["Mod ⇧ L", "selectAllMatches"],
  ["Mod /", "comment"],
  ["Alt ↑ / ↓", "moveLine"],
  ["Alt ⇧ ↑ / ↓", "copyLine"],
  ["F8", "nextIssue"],
].map(([keys, action]) => [
  keys.replace(
    "Mod",
    /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl",
  ),
  action,
]);
