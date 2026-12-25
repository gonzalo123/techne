import {
  EditorState,
  EditorView,
  HighlightStyle,
  bracketMatching,
  drawSelection,
  openSearchPanel,
  highlightActiveLine,
  highlightActiveLineGutter,
  indentUnit,
  lineNumbers,
  python,
  syntaxHighlighting,
  tags,
} from "../../vendor/codemirror/editor.js";

import { tools, localize, markIssues } from "./editor-tools.js";

export const highlight = HighlightStyle.define([
  { tag: tags.keyword, color: "#834295", fontWeight: "600" },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    color: "#15569a",
  },
  {
    tag: [tags.typeName, tags.className, tags.definition(tags.className)],
    color: "#945118",
    fontWeight: "600",
  },
  { tag: [tags.string, tags.special(tags.string)], color: "#16734d" },
  { tag: [tags.self, tags.special(tags.variableName)], color: "#a33b2a" },
  { tag: tags.number, color: "#ac441e" },
  { tag: tags.comment, color: "#677561", fontStyle: "italic" },
  { tag: tags.operator, color: "#794284" },
]);

export function createEditor(
  parent,
  onEdit,
  onMove,
  label = "Python",
  readOnly = false,
) {
  function state(doc) {
    return EditorState.create({
      doc,
      extensions: [
        python(),
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
        readOnly ? EditorView.lineWrapping : [],
        lineNumbers(),
        readOnly ? [] : tools(),
        drawSelection(),
        bracketMatching(),
        indentUnit.of("    "),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        syntaxHighlighting(highlight),
        EditorView.contentAttributes.of({
          "aria-label": label,
          spellcheck: "false",
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onEdit(update.state.doc.toString());
          if (update.selectionSet || update.docChanged) {
            const pos = update.state.selection.main.head;
            const line = update.state.doc.lineAt(pos);
            onMove(line.number, pos - line.from + 1);
          }
        }),
      ],
    });
  }
  const view = new EditorView({ state: state(""), parent });
  return {
    code: () => view.state.doc.toString(),
    find: () => openSearchPanel(view),
    localize: () => localize(view),
    markIssues: (issues = []) => markIssues(view, issues),
    load(text, highlightLine = 1) {
      view.setState(state(text));
      view.scrollDOM.scrollTop = view.scrollDOM.scrollLeft = 0;
      if (highlightLine > 1) {
        const anchor = view.state.doc.line(highlightLine).from;
        view.dispatch({ selection: { anchor }, scrollIntoView: true });
      }
      onMove(1, 1);
    },
    refresh() {
      view.requestMeasure();
    },
    goTo(n) {
      const line = view.state.doc.line(Math.min(n, view.state.doc.lines));
      view.dispatch({ selection: { anchor: line.from }, scrollIntoView: true });
      view.focus();
    },
  };
}
