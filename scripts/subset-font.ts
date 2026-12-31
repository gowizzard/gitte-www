import { brotliCompressSync, constants } from "node:zlib";
import { fontCharacters } from "../src/font";

const KNOWN_TAGS = ["cmap", "head", "hhea", "hmtx", "maxp", "name", "OS/2", "post", "cvt ", "fpgm", "glyf", "loca", "prep", "CFF ", "VORG", "EBDT", "EBLC", "gasp", "hdmx", "kern", "LTSH", "PCLT", "VDMX", "vhea", "vmtx", "BASE", "GDEF", "GPOS", "GSUB", "EBSC", "JSTF", "MATH", "CBDT", "CBLC", "COLR", "CPAL", "SVG ", "sbix", "acnt", "avar", "bdat", "bloc", "bsln", "cvar", "fdsc", "feat", "fmtx", "fvar", "gvar", "hsty", "just", "lcar", "mort", "morx", "opbd", "prop", "trak", "Zapf", "Silf", "Glat", "Gloc", "Feat", "Sill"];
const UNTRANSFORMED = 0xc0;

function base128(value: number): number[] {
  const bytes = [value & 0x7f];
  for (let rest = value >>> 7; rest > 0; rest >>>= 7) bytes.unshift((rest & 0x7f) | 0x80);
  return bytes;
}

function woff2(sfnt: Buffer): Buffer {
  const count = sfnt.readUInt16BE(4);
  const tables = Array.from({ length: count }, (_, index) => {
    const entry = 12 + index * 16;
    const offset = sfnt.readUInt32BE(entry + 8);
    return { tag: sfnt.toString("latin1", entry, entry + 4), data: sfnt.subarray(offset, offset + sfnt.readUInt32BE(entry + 12)) };
  }).sort((a, b) => (a.tag < b.tag ? -1 : 1));
  const loca = tables.findIndex((table) => table.tag === "loca");
  if (loca >= 0) {
    const [entry] = tables.splice(loca, 1);
    tables.splice(tables.findIndex((table) => table.tag === "glyf") + 1, 0, entry);
  }
  const directory: number[] = [];
  let sfntSize = 12 + 16 * count;
  for (const table of tables) {
    const known = KNOWN_TAGS.indexOf(table.tag);
    directory.push((known < 0 ? 63 : known) | (table.tag === "glyf" || table.tag === "loca" ? UNTRANSFORMED : 0));
    if (known < 0) directory.push(...Buffer.from(table.tag, "latin1"));
    directory.push(...base128(table.data.length));
    sfntSize += Math.ceil(table.data.length / 4) * 4;
  }
  const stream = Buffer.concat(tables.map((table) => table.data));
  const compressed = brotliCompressSync(stream, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT,
      [constants.BROTLI_PARAM_SIZE_HINT]: stream.length,
    },
  });
  const file = Buffer.alloc(Math.ceil((48 + directory.length + compressed.length) / 4) * 4);
  file.write("wOF2", 0, "latin1");
  sfnt.copy(file, 4, 0, 4);
  file.writeUInt32BE(file.length, 8);
  file.writeUInt16BE(count, 12);
  file.writeUInt32BE(sfntSize, 16);
  file.writeUInt32BE(compressed.length, 20);
  file.writeUInt16BE(1, 24);
  Buffer.from(directory).copy(file, 48);
  compressed.copy(file, 48 + directory.length);
  return file;
}

const source = process.argv[2];
if (!source) {
  console.error("usage: bun scripts/subset-font.ts PATH/JetBrainsMono[wght].ttf");
  process.exit(1);
}

const codes = [...Array.from({ length: 0x7f - 0x20 }, (_, index) => 0x20 + index), ...[...fontCharacters].map((character) => character.codePointAt(0) ?? 0)];
const subset = `${import.meta.dir}/../node_modules/.cache-font-subset.ttf`;
const result = Bun.spawnSync([
  "hb-subset",
  source,
  `--unicodes=${codes.map((code) => code.toString(16)).join(",")}`,
  "--variations=wght=400:700",
  "--layout-features=",
  "--no-hinting",
  `--output-file=${subset}`,
]);
if (result.exitCode !== 0) {
  console.error(result.stderr.toString());
  process.exit(1);
}

const target = `${import.meta.dir}/../src/fonts/jetbrains-mono.woff2`;
const font = woff2(Buffer.from(await Bun.file(subset).arrayBuffer()));
await Bun.write(target, font);
await Bun.file(subset).delete();
console.log(`${codes.length} characters, ${font.length} bytes`);
