import { test } from '@playwright/test';

/**
 * Marks the running test as a known defect (expected failure).
 * The test checks the expected behavior, so it fails while the defect exists.
 * Run with SHOW_DEFECTS=1 to switch the mark off and see the real failure.
 */
export function knownDefect(id: string, description: string): void {
  test.fail(process.env.SHOW_DEFECTS !== '1', `Known defect ${id}: ${description}`);
}