import React, { useEffect, useRef } from "react";
import * as monaco from "monaco-editor/editor/editor.api";

// Options shared by both editors.
const baseOptions = {
  theme: "vs-dark",
  // Monaco types through the EditContext API by default. A plain textarea is
  // what works reliably with the soft keyboard of Android WebViews.
  editContext: false,
  stickyScroll: { enabled: false },
};

interface CodeInputProps {
  language: string;
  value: string;
  onChange: (value: string) => void;
}

export const CodeInput: React.FC<CodeInputProps> = ({
  language,
  value,
  onChange,
}) => {
  const container = useRef<HTMLDivElement>(null);
  const latest = useRef({ value, onChange });

  useEffect(() => {
    latest.current = { value, onChange };
  }, [value, onChange]);

  useEffect(() => {
    const editor = monaco.editor.create(container.current!, {
      ...baseOptions,
      language,
      value: latest.current.value,
    });
    editor.onDidChangeModelContent(() =>
      latest.current.onChange(editor.getValue())
    );
    return () => {
      editor.getModel()?.dispose();
      editor.dispose();
    };
  }, [language]);

  return <div ref={container} style={{ width: "100vw", height: "300px" }} />;
};

interface CodeDiffProps {
  language: string;
  original: string;
  modified: string;
}

export const CodeDiff: React.FC<CodeDiffProps> = ({
  language,
  original,
  modified,
}) => {
  const container = useRef<HTMLDivElement>(null);
  const models = useRef<monaco.editor.IDiffEditorModel | null>(null);

  useEffect(() => {
    const editor = monaco.editor.createDiffEditor(container.current!, {
      ...baseOptions,
      readOnly: true,
      renderSideBySide: true,
      // The text above the editor promises "left: solution, right: your code",
      // so stay side by side on narrow screens too.
      useInlineViewWhenSpaceIsLimited: false,
      renderMarginRevertIcon: false,
      renderGutterMenu: false,
      automaticLayout: true,
    });
    const created = {
      original: monaco.editor.createModel("", language),
      modified: monaco.editor.createModel("", language),
    };
    editor.setModel(created);
    // Monaco reserves a glyph margin next to the solution, which costs two
    // characters of code on a phone. Nothing is shown in it here.
    editor.getOriginalEditor().updateOptions({ glyphMargin: false });
    models.current = created;
    return () => {
      models.current = null;
      editor.dispose();
      created.original.dispose();
      created.modified.dispose();
    };
  }, [language]);

  useEffect(() => {
    if (models.current && models.current.original.getValue() !== original) {
      models.current.original.setValue(original);
    }
    if (models.current && models.current.modified.getValue() !== modified) {
      models.current.modified.setValue(modified);
    }
  }, [language, original, modified]);

  return <div ref={container} style={{ width: "100%", height: "300px" }} />;
};
