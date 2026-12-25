import {
  EditorState,
  EditorView,
  python,
  indentUnit,
  syntaxHighlighting,
  keymap,
  defaultKeymap,
  history,
  historyKeymap,
  bracketMatching,
  closeBrackets,
  closeBracketsKeymap,
} from "../../vendor/codemirror/editor.js";
import { highlight } from "./editor.js";

export function consoleInput(parent, submit, clear) {
  const commands = [];
  let position = 0;
  let draft = "";

  function recall(direction) {
    const { doc, selection } = view.state;
    const line = doc.lineAt(selection.main.head);
    if (
      !selection.main.empty ||
      line.number !== (direction < 0 ? 1 : doc.lines)
    )
      return false;
    const next = position + direction;
    if (next < 0 || next > commands.length) return false;
    if (position === commands.length) draft = text();
    position = next;
    replace(commands[position] ?? draft);
    return true;
  }

  const enter = defaultKeymap.find((binding) => binding.key === "Enter");
  const extensions = [
    python(),
    syntaxHighlighting(highlight),
    indentUnit.of("    "),
    history(),
    EditorView.lineWrapping,
    bracketMatching(),
    closeBrackets(),
    keymap.of([
      { key: "Enter", run: send, shift: enter.run },
      { key: "Mod-Enter", run: send },
      {
        key: "Ctrl-l",
        run: () => {
          clear();
          return true;
        },
      },
      { key: "ArrowUp", run: () => recall(-1) },
      { key: "ArrowDown", run: () => recall(1) },
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...historyKeymap,
    ]),
  ];
  const view = new EditorView({ parent, extensions });
  view.contentDOM.setAttribute("aria-labelledby", "replTab");

  function text() {
    return view.state.doc.toString();
  }
  function send() {
    submit();
    return true;
  }
  function replace(doc) {
    view.setState(
      EditorState.create({
        doc,
        selection: { anchor: doc.length },
        extensions,
      }),
    );
  }
  function remember(source) {
    if (commands.at(-1) !== source) commands.push(source);
    if (commands.length > 50) commands.shift();
    position = commands.length;
    draft = "";
  }
  return {
    text,
    remember,
    clear: () => replace(""),
    newline: () => enter.run(view),
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}
