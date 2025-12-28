<script setup lang="ts">
import { useFileStore } from "../stores/useFileStore";

const fileStore = useFileStore();

function handleTabClick(id: string) {
  fileStore.setActiveFile(id);
}

function handleClose(id: string, event: Event) {
  event.stopPropagation();
  fileStore.closeFile(id);
}
</script>

<template>
  <div class="flex flex-row bg-gray-100 border-b border-gray-300 overflow-x-auto h-9">
    <div
      v-for="file in fileStore.files"
      :key="file.id"
      class="flex items-center px-3 py-1 text-sm border-r border-gray-300 cursor-pointer select-none min-w-[120px] max-w-[200px] group relative"
      :class="[
        file.id === fileStore.activeFileId
          ? 'bg-white text-gray-800 font-medium'
          : 'bg-gray-200 text-gray-600 hover:bg-gray-100',
      ]"
      @click="handleTabClick(file.id)"
    >
      <span class="truncate mr-4">{{ file.name }}</span>
      <button
        class="absolute right-2 p-0.5 rounded-sm opacity-0 group-hover:opacity-100 hover:bg-gray-300 text-gray-500 hover:text-red-500 transition-all"
        @click="(e) => handleClose(file.id, e)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
  </div>
</template>
