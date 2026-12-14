/**
 * Conflict-free Yjs <-> Monaco Editor binding with LF normalization,
 * sorted multi-change deltas, and remote cursor/selection tracking.
 */
export function bindYjsToMonaco({
  yText,
  ydoc,
  editor,
  monaco,
  onCursorChange,
  onLocalType,
}) {
  const model = editor.getModel();
  if (!model || !yText || !ydoc) return () => {};

  // Ensure Monaco uses LF (\n) so UTF-16 offsets match Y.Text 1:1 across Windows/Mac/Linux
  if (monaco?.editor?.EndOfLineSequence) {
    model.setEOL(monaco.editor.EndOfLineSequence.LF);
  }

  let isApplyingRemote = false;

  const initialText = yText.toString().replace(/\r\n/g, "\n");
  if (model.getValue() !== initialText) {
    isApplyingRemote = true;
    model.setValue(initialText);
    if (monaco?.editor?.EndOfLineSequence) {
      model.setEOL(monaco.editor.EndOfLineSequence.LF);
    }
    isApplyingRemote = false;
  }

  // Push local Monaco deltas into Y.Text (sorted descending by offset so multi-change batches stay exact)
  const modelContentDisposable = editor.onDidChangeModelContent((event) => {
    if (isApplyingRemote) return;

    const sortedChanges = [...event.changes].sort(
      (a, b) => b.rangeOffset - a.rangeOffset
    );

    ydoc.transact(() => {
      for (const change of sortedChanges) {
        if (change.rangeLength > 0) {
          yText.delete(change.rangeOffset, change.rangeLength);
        }
        if (change.text) {
          const normalized = change.text.replace(/\r\n/g, "\n");
          yText.insert(change.rangeOffset, normalized);
        }
      }
    }, "local-monaco");

    onLocalType?.();
  });

  // Apply remote Y.Text deltas into Monaco using pre-edit model positions
  const yTextObserver = (event) => {
    if (event.transaction.origin === "local-monaco") return;

    const targetValue = yText.toString().replace(/\r\n/g, "\n");
    if (model.getValue() === targetValue) return;

    isApplyingRemote = true;
    try {
      let oldIndex = 0;
      const edits = [];

      for (const delta of event.delta) {
        if (delta.retain !== undefined) {
          oldIndex += delta.retain;
        } else if (delta.insert !== undefined) {
          const pos = model.getPositionAt(oldIndex);
          const insertText = String(delta.insert).replace(/\r\n/g, "\n");
          edits.push({
            range: new monaco.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column),
            text: insertText,
            forceMoveMarkers: true,
          });
          // Do NOT advance oldIndex on insert because oldIndex tracks positions in the pre-edit model
        } else if (delta.delete !== undefined) {
          const startPos = model.getPositionAt(oldIndex);
          const endPos = model.getPositionAt(oldIndex + delta.delete);
          edits.push({
            range: new monaco.Range(
              startPos.lineNumber,
              startPos.column,
              endPos.lineNumber,
              endPos.column
            ),
            text: "",
          });
          oldIndex += delta.delete;
        }
      }

      if (edits.length > 0) {
        model.applyEdits(edits);
      }

      // Defensive check: if model still differs (e.g. concurrent multi-op edge case), reconcile cleanly
      if (model.getValue() !== targetValue) {
        const savedSelections = editor.getSelections();
        model.setValue(targetValue);
        if (savedSelections) {
          editor.setSelections(savedSelections);
        }
      }
    } finally {
      isApplyingRemote = false;
    }
  };

  yText.observe(yTextObserver);

  const cursorDisposable = editor.onDidChangeCursorSelection((e) => {
    if (!onCursorChange) return;
    const sel = e.selection;
    onCursorChange({
      position: {
        lineNumber: sel.positionLineNumber,
        column: sel.positionColumn,
      },
      selection: {
        startLineNumber: sel.startLineNumber,
        startColumn: sel.startColumn,
        endLineNumber: sel.endLineNumber,
        endColumn: sel.endColumn,
      },
    });
  });

  return () => {
    modelContentDisposable.dispose();
    cursorDisposable.dispose();
    yText.unobserve(yTextObserver);
  };
}

/**
 * Renders remote participant cursors, selections, and inline name tags inside Monaco.
 */
export function applyRemoteCursorDecorations({
  editor,
  monaco,
  remoteAwarenessMap,
  previousDecorationIds = [],
}) {
  if (!editor || !monaco) return previousDecorationIds;
  const model = editor.getModel();
  if (!model) return previousDecorationIds;

  const decorations = [];
  const lineCount = model.getLineCount();

  for (const [, entry] of Object.entries(remoteAwarenessMap || {})) {
    const aw = entry?.awareness;
    if (!aw?.position) continue;

    const isHost = entry.role === "host";
    const cursorCls = isHost ? "nx-remote-cursor-host" : "nx-remote-cursor-participant";
    const selCls = isHost ? "nx-remote-selection-host" : "nx-remote-selection-participant";
    const badgeCls = isHost
      ? "nx-remote-badge-host"
      : "nx-remote-badge-participant";

    const line = Math.min(Math.max(1, aw.position.lineNumber || 1), lineCount);
    const maxCol = model.getLineMaxColumn(line);
    const col = Math.min(Math.max(1, aw.position.column || 1), maxCol);
    const shortName = (entry.name || "Partner").split(" ")[0];

    decorations.push({
      range: new monaco.Range(line, col, line, col),
      options: {
        className: cursorCls,
        after: {
          content: ` ${shortName} `,
          inlineClassName: badgeCls,
        },
        hoverMessage: {
          value: `**${entry.name || "Partner"}** (${entry.role || "participant"})`,
        },
        stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
      },
    });

    if (
      aw.selection &&
      (aw.selection.startLineNumber !== aw.selection.endLineNumber ||
        aw.selection.startColumn !== aw.selection.endColumn)
    ) {
      const sLine = Math.min(Math.max(1, aw.selection.startLineNumber), lineCount);
      const eLine = Math.min(Math.max(1, aw.selection.endLineNumber), lineCount);
      const sCol = Math.min(Math.max(1, aw.selection.startColumn), model.getLineMaxColumn(sLine));
      const eCol = Math.min(Math.max(1, aw.selection.endColumn), model.getLineMaxColumn(eLine));

      decorations.push({
        range: new monaco.Range(sLine, sCol, eLine, eCol),
        options: {
          className: selCls,
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        },
      });
    }
  }

  return editor.deltaDecorations(previousDecorationIds, decorations);
}
