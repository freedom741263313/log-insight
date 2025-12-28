import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { fileApi } from "../api/fileApi";

export interface LogFile {
  id: string; // Unique ID (e.g., path)
  name: string;
  path: string;
  size: number;
  content: string; // Currently loaded content (for MVP)
  isLoaded: boolean;
}

export const useFileStore = defineStore("file", () => {
  const files = ref<LogFile[]>([]);
  const activeFileId = ref<string | null>(null);

  const activeFile = computed(() => 
    files.value.find((f) => f.id === activeFileId.value)
  );

  /**
   * Opens a file, reads its initial chunk, and adds it to the tabs.
   */
  async function openFile(path: string, name: string) {
    // Check if already open
    const existing = files.value.find((f) => f.id === path);
    if (existing) {
      activeFileId.value = path;
      return;
    }

    // MVP: Read first 1MB just to show something
    const chunkSize = 1024 * 1024; // 1MB
    try {
      const chunk = await fileApi.readFileChunk(path, 0, chunkSize);
      
      const newFile: LogFile = {
        id: path,
        name,
        path,
        size: chunk.total_size,
        content: chunk.content,
        isLoaded: true,
      };

      files.value.push(newFile);
      activeFileId.value = path;
    } catch (error) {
      console.error("Failed to open file:", error);
      // TODO: Show error notification
    }
  }

  function closeFile(id: string) {
    const index = files.value.findIndex((f) => f.id === id);
    if (index !== -1) {
      files.value.splice(index, 1);
      if (activeFileId.value === id) {
        // Switch to the previous file if available, or null
        activeFileId.value = files.value.length > 0 ? files.value[Math.max(0, index - 1)].id : null;
      }
    }
  }

  function setActiveFile(id: string) {
    activeFileId.value = id;
  }

  return {
    files,
    activeFileId,
    activeFile,
    openFile,
    closeFile,
    setActiveFile,
  };
});
