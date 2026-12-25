import EditorWorker from 'monaco-editor/editor/editor.worker?worker';

// The diff view of the solution computes its differences in this worker.
self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};
