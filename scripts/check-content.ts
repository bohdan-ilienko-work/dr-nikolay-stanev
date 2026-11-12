import { checkContent } from "../src/lib/content-check";
try {
  const report = checkContent();
  console.log(
    `Content check: ${report.pages} localized pages; ${report.errors.length} errors; ${report.warnings.length} documented pending clinical reviews.`,
  );
  if (report.errors.length) {
    console.error(report.errors.join("\n"));
    process.exitCode = 1;
  }
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Invalid configuration",
  );
  process.exitCode = 1;
}
