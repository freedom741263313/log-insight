import { invoke } from "@tauri-apps/api/core";

export interface FileChunk {
  content: string;
  offset: number;
  total_size: number;
}

export const fileApi = {
  /**
   * Reads a chunk of a file from a specific offset.
   * @param path Absolute path to the file
   * @param offset Byte offset to start reading from
   * @param size Number of bytes to read
   */
  async readFileChunk(path: string, offset: number, size: number): Promise<FileChunk> {
    return await invoke<FileChunk>("read_file_chunk", {
      path,
      offset,
      size,
    });
  },
};
