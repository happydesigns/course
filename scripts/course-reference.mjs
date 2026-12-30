import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import ts from "typescript";
import { CourseInputSchema } from "../packages/course/dist/reader.js";
import { courseCollectionSchema } from "../packages/nuxt/schemas/index.ts";

const read = path => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const code = value => "`" + value + "`";
const block = (lines, language = "ts") => ["```" + language, ...lines, "```"].join("\n");
const target = "docs/content/5.reference.md";
const reader = "packages/nuxt/app/components/CourseReader.vue";
const content = "packages/nuxt/app/composables/useCourseContent.ts";

// Follow the published type targets, including re-exports and the JS helper's adjacent declaration.
function entries(directory, label) {
  const pkg = JSON.parse(read(join(directory, "package.json")));
  return Object.entries(pkg.exports).map(([key, entry]) => ({
    title: label + " " + (key === "." ? "root" : key.slice(2)),
    name: pkg.name + key.slice(1),
    path: join(directory, typeof entry === "string" ? entry.replace(/\.js$/, ".d.ts") : entry.types),
    layer: typeof entry === "string" && entry.endsWith("/nuxt.config.ts")
  }));
}

const packages = [...entries("packages/course", "Core"), ...entries("packages/nuxt", "Nuxt")];
const program = ts.createProgram([content, ...packages.filter(item => !item.layer).map(item => item.path)], {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ESNext,
  strict: true,
  types: []
});
const checker = program.getTypeChecker();

function exportsOf(path) {
  const file = program.getSourceFile(path);
  assert(file, `Missing ${path}. Build the core package first.`);
  const symbols = checker.getExportsOfModule(checker.getSymbolAtLocation(file));
  return symbols.map(symbol => {
    const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    assert(resolved.declarations?.length, `Unresolved export ${symbol.name} from ${path}`);
    return { name: symbol.name, declaration: resolved.valueDeclaration, type: resolved.declarations[0] };
  });
}

function describeEntry({ title, name, path, layer }) {
  const sections = ["### " + title, code(name)];
  if (layer) {
    read(path);
    sections.push("Nuxt layer for " + code("extends") + ".");
  } else {
    const functions = [], values = [], types = [], contracts = [];
    for (const { name: symbol, declaration, type } of exportsOf(path)) {
      if (name.endsWith("/types") && (ts.isInterfaceDeclaration(type) || ts.isTypeAliasDeclaration(type))) {
        contracts.push(type.getText().replaceAll("\r\n", "\n"));
      }
      if (!declaration) types.push(symbol);
      else if (ts.isFunctionDeclaration(declaration)) {
        const signature = checker.getSignatureFromDeclaration(declaration);
        functions.push("declare function " + symbol + checker.signatureToString(signature, declaration, ts.TypeFormatFlags.NoTruncation) + ";");
      } else values.push(symbol);
    }
    if (functions.length) sections.push(block(functions.sort()));
    if (values.length) sections.push("Values include " + values.sort().map(code).join(", ") + ".");
    if (types.length) sections.push("Type exports include " + types.sort().map(code).join(", ") + ".");
    if (contracts.length) sections.push(block(contracts));
  }
  return sections.join("\n\n");
}

function describeReader() {
  // Use the layer's own Vue compiler so slot bindings and props follow the component.
  const { parse } = createRequire(new URL("../packages/nuxt/package.json", import.meta.url))("vue/compiler-sfc");
  const { descriptor, errors } = parse(read(reader), { filename: reader });
  assert.deepEqual(errors, []);
  const script = ts.createSourceFile("reader.ts", descriptor.scriptSetup.content, ts.ScriptTarget.Latest);
  const props = [], slots = [];
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(script) === "defineProps") {
      for (const prop of node.typeArguments[0].members) props.push("  " + prop.getText(script));
    }
    ts.forEachChild(node, visit);
  }
  function visitTemplate(node) {
    if (node.tag === "slot") {
      const name = node.props.find(prop => prop.name === "name")?.value.content ?? "default";
      const keys = node.props.filter(prop => prop.name === "bind").map(prop => prop.arg.content);
      slots.push(code("#" + name + "=\"{ " + keys.join(", ") + " }\""));
    }
    node.children?.forEach(visitTemplate);
  }
  visit(script);
  visitTemplate(descriptor.template.ast);
  assert(props.length && slots.length, "Review the CourseReader contract");
  const composable = exportsOf(content).find(item => item.name === "useCourseContent");
  assert(composable?.declaration && ts.isFunctionDeclaration(composable.declaration), "Review useCourseContent");
  const { name, declaration } = composable;
  const params = declaration.parameters.map(param => param.getText()).join(", ");
  return [
    block(["interface CourseReaderProps {", ...props, "}"]),
    "Scoped slots include " + slots.join(", ") + ".",
    "The layer auto-imports " + code(name + "(" + params + ")") + ". Its snapshot name must match the producer."
  ].join("\n\n");
}

function describeSchema(schema) {
  const { properties, required } = schema.toJSONSchema({ io: "input" });
  const fields = Object.entries(properties).map(([name, field]) => {
    const type = field.enum?.join(" or ") ?? field.type;
    assert(type, "Review schema field " + name);
    return `| ${code(name)} | ${type} | ${required.includes(name) ? "Yes" : "No"} |`;
  });
  return ["| Field | Kind | Required |", "| --- | --- | --- |", ...fields].join("\n");
}

const reference = [
  "---\ntitle: Course API\ndescription: Reader props, slot bindings, schema fields and exports generated from the Course packages.\n---",
  "<!-- Generated by pnpm docs:generate. Edit the source contracts or scripts/course-reference.mjs. -->",
  "Use the [reader guide](./3.reader.md) for routing and persistence. TypeScript marks optional props with " + code("?") + ".",
  "## CourseReader",
  describeReader(),
  "## Reader frontmatter",
  "These fields come from " + code("courseCollectionSchema") + ". The [directory validator](./2.authoring.md) also checks relationships across files.",
  describeSchema(courseCollectionSchema),
  "## Course inputs",
  "Each overview input follows " + code("CourseInputSchema") + ". The validator also checks combinations such as fixed and default values.",
  describeSchema(CourseInputSchema),
  "## Package exports",
  "Use the core root in Node and the reader entry in browser code. The input helpers accept the relevant fields of " + code("CourseInput") + " as " + code("InputDefinition") + ".",
  ...packages.map(describeEntry),
  "## Layer defaults",
  "These are the layer's source defaults. The reader gets the overview and outline headings from the Nuxt UI locale. The legacy " + code("overviewLabel") + " and " + code("outlineLabel") + " entries do not override those headings.",
  "An undated overview also follows the locale unless you set " + code("draftLabel") + " in the [course metadata configuration](https://github.com/happydesigns/course/blob/main/README.md#configuration) in " + code("app/app.config.ts") + ".",
  block([read("packages/nuxt/app/app.config.ts").trimEnd()], "ts [app/app.config.ts]")
].join("\n\n") + "\n";

if (process.argv.includes("--check")) {
  if (read(target) !== reference) {
    console.error(target + " is stale. Run pnpm docs:generate and review the diff.");
    process.exitCode = 1;
  }
} else {
  writeFileSync(target, reference);
}
