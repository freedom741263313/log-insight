<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue";
import * as monaco from "monaco-editor";

const props = defineProps<{
  content: string;
  language?: string;
  readOnly?: boolean;
}>();

const editorContainer = ref<HTMLElement | null>(null);
let editorInstance: monaco.editor.IStandaloneCodeEditor | null = null;

onMounted(() => {
  if (editorContainer.value) {
    editorInstance = monaco.editor.create(editorContainer.value, {
      value: props.content,
      language: props.language || "plaintext",
      theme: "vs-light", // or 'vs-dark'
      readOnly: props.readOnly ?? true,
      automaticLayout: true,
      scrollBeyondLastLine: false,
      minimap: { enabled: true },
      wordWrap: "on",
    });
  }
});

watch(
  () => props.content,
  (newValue) => {
    if (editorInstance && newValue !== editorInstance.getValue()) {
      editorInstance.setValue(newValue);
    }
  }
);

watch(
  () => props.language,
  (newLang) => {
    if (editorInstance) {
      monaco.editor.setModelLanguage(
        editorInstance.getModel()!,
        newLang || "plaintext"
      );
    }
  }
);

onUnmounted(() => {
  if (editorInstance) {
    editorInstance.dispose();
  }
});
</script>

<template>
  <div ref="editorContainer" class="w-full h-full overflow-hidden"></div>
</template>
