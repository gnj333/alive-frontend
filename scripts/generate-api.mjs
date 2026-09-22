import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import openapiTS, { astToString } from 'openapi-typescript';

const openapiUrl = process.env.OPENAPI_URL ?? 'http://localhost:3000/openapi.json';
const outputPath = resolve('src/shared/api/generated/schema.ts');
const schema = await openapiTS(new URL(openapiUrl));
const output = `${astToString(schema)}\n`;

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, output, 'utf8');

console.log(`Generated ${outputPath} from ${openapiUrl}`);
