export async function readInput(path: string): Promise<string> {
  try {
    const data = await Deno.readTextFile(path);
    return data.replace(/\r\n/g, "\n"); // normalize line endings
  } catch (error) {
    console.error(`Failed to read input at ${path}:`, error);
    throw error;
  }
}
