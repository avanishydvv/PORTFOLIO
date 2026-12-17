import { register } from "node:module";
import { pathToFileURL } from "node:url";

register(
  `data:text/javascript,${encodeURIComponent(`
    import { existsSync } from "node:fs";
    import { resolve as resolvePath } from "node:path";
    import { pathToFileURL } from "node:url";

    const rootSrc = resolvePath(process.cwd(), "src");

    export async function resolve(specifier, context, nextResolve) {
      if (specifier.startsWith("@/")) {
        const sub = specifier.slice(2);
        for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
          const candidate = resolvePath(rootSrc, sub + ext);
          if (existsSync(candidate)) {
            return nextResolve(pathToFileURL(candidate).href, context);
          }
        }
      }
      return nextResolve(specifier, context);
    }
  `)}`,
  pathToFileURL("./")
);
