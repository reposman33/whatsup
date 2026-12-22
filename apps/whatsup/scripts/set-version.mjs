import { writeFileSync } from "fs";

const sha = process.env.VERCEL_GIT_COMMIT_SHA
const target = new URL('../src/version.ts',import.meta.url)

if(sha) {
  writeFileSync(target,`export const COMMIT_SHA = '${sha.slice(0,7)}';\n`)
  console.log(`${target} gewijzigd naar export const COMMIT_SHA = ${sha.slice(0,7)};`)
} else {
  console.log(`${target} ongewijzigd, sha (${sha}) ontbreekt`)
}