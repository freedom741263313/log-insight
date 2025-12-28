use serde::{Deserialize, Serialize};
use std::fs::File;
use std::io::{BufReader, Read, Seek, SeekFrom};

#[derive(Debug, Serialize, Deserialize, PartialEq)]
pub struct FileChunk {
    pub content: String,
    pub offset: u64,
    pub total_size: u64,
}

#[tauri::command]
pub async fn read_file_chunk(path: String, offset: u64, size: usize) -> Result<FileChunk, String> {
    let file = File::open(&path).map_err(|e| e.to_string())?;
    let total_size = file.metadata().map_err(|e| e.to_string())?.len();
    
    let mut reader = BufReader::new(file);
    reader.seek(SeekFrom::Start(offset)).map_err(|e| e.to_string())?;
    
    let mut buffer = vec![0; size];
    let bytes_read = reader.read(&mut buffer).map_err(|e| e.to_string())?;
    buffer.truncate(bytes_read);
    
    let content = String::from_utf8_lossy(&buffer).to_string();
    
    Ok(FileChunk {
        content,
        offset,
        total_size,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use tempfile::NamedTempFile;

    #[tokio::test]
    async fn test_read_file_chunk_success() {
        // Create a temp file with known content
        let mut temp_file = NamedTempFile::new().unwrap();
        let content = "Hello, World! This is a test file.";
        write!(temp_file, "{}", content).unwrap();
        let path = temp_file.path().to_str().unwrap().to_string();

        // Test reading the first chunk
        let chunk = read_file_chunk(path.clone(), 0, 5).await.unwrap();
        assert_eq!(chunk.content, "Hello");
        assert_eq!(chunk.offset, 0);
        assert_eq!(chunk.total_size, content.len() as u64);

        // Test reading from offset
        let chunk = read_file_chunk(path.clone(), 7, 5).await.unwrap();
        assert_eq!(chunk.content, "World");
        assert_eq!(chunk.offset, 7);

        // Test reading past end (should return partial/empty)
        let chunk = read_file_chunk(path.clone(), 100, 10).await.unwrap();
        assert_eq!(chunk.content, "");
    }

    #[tokio::test]
    async fn test_read_file_not_found() {
        let result = read_file_chunk("non_existent_file.txt".to_string(), 0, 100).await;
        assert!(result.is_err());
    }
}
