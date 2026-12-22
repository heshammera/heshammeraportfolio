import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
for (const project of JSON.parse(
  await readFile("content/projects.json", "utf8"),
)) {
  for (const path of [project.cover, ...project.images])
    if (path.startsWith("/") && !existsSync("public" + path))
      throw Error("Missing file " + path);
}
