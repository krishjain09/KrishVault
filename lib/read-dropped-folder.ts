// Recursively walks a dropped folder (via the webkitGetAsEntry API) and
// returns every PDF file inside it, along with the top-level folder name —
// used to auto-match a dropped folder like "LLD Introduction" to the module
// of the same name.

export interface DroppedFolderResult {
  folderName: string | null;
  files: File[];
}

function readEntryFile(entry: any): Promise<File> {
  return new Promise((resolve, reject) => entry.file(resolve, reject));
}

function readDirEntries(reader: any): Promise<any[]> {
  return new Promise((resolve, reject) => reader.readEntries(resolve, reject));
}

async function walk(entry: any, files: File[]) {
  if (entry.isFile) {
    if (/\.pdf$/i.test(entry.name)) {
      files.push(await readEntryFile(entry));
    }
  } else if (entry.isDirectory) {
    const reader = entry.createReader();
    let batch: any[];
    do {
      batch = await readDirEntries(reader);
      for (const child of batch) {
        await walk(child, files);
      }
    } while (batch.length > 0);
  }
}

export async function readDroppedItems(items: DataTransferItemList): Promise<DroppedFolderResult> {
  const files: File[] = [];
  let folderName: string | null = null;

  const entries = Array.from(items)
    .map((item) => (typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null))
    .filter(Boolean) as any[];

  for (const entry of entries) {
    if (entry.isDirectory && !folderName) folderName = entry.name;
    await walk(entry, files);
  }

  return { folderName, files };
}
