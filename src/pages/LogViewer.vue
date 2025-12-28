<script setup lang="ts">
import { ref } from "vue";
import { open } from "@tauri-apps/plugin-dialog";
import { useFileStore } from "../stores/useFileStore";
import FileTabs from "../components/FileTabs.vue";

const fileStore = useFileStore();
const isLoading = ref(false);

async function openFileDialog() {
  try {
    const selected = await open({
      multiple: true,
      filters: [
        {
          name: "Logs",
          extensions: ["log", "txt", "json", "csv", "md", "rs", "ts"],
        },
      ],
    });

    if (selected) {
      isLoading.value = true;
      const paths = Array.isArray(selected) ? selected : [selected];
      
      for (const path of paths) {
        // Simple name extraction for MVP
        const name = path.split(/[/\\]/).pop() || path;
        await fileStore.openFile(path, name);
      }
      isLoading.value = false;
    }
  } catch (err) {
    console.error(err);
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col h-screen w-full bg-white text-gray-800">
    <!-- Toolbar / Header -->
    <div class="h-10 border-b border-gray-300 flex items-center px-4 bg-gray-50">
      <button
        class="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors"
        @click="openFileDialog"
      >
        Open File(s)
      </button>
      <span v-if="isLoading" class="ml-4 text-xs text-gray-500">Loading...</span>
    </div>

    <!-- Tabs -->
    <FileTabs />

    <!-- Main Content Area -->
    <div class="flex-1 overflow-hidden relative bg-gray-50">
      <div v-if="fileStore.activeFile" class="h-full w-full flex flex-col">
        <div class="flex-1 overflow-hidden">
          <LogEditor 
            :content="fileStore.activeFile.content" 
            :language="'plaintext'"
            :read-only="true"
          />
        </div>
        
        <div class="h-6 bg-blue-50 border-t border-blue-200 text-xs flex items-center px-4 text-gray-500 shrink-0">
          Path: {{ fileStore.activeFile.path }} | Size: {{ fileStore.activeFile.size }} bytes
        </div>
      </div>

      <div v-else class="h-full w-full flex items-center justify-center text-gray-400">
        <div class="text-center">
          <p class="mb-2 text-lg">No file open</p>
          <p class="text-sm">Click "Open File" to start analyzing logs</p>
        </div>
      </div>
    </div>
  </div>
</template>
