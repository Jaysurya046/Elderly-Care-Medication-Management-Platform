import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Phase 8d-3: Infra, Dockerfiles, Strict CSP, CI & E2E Validation', () => {
  const rootDir = path.resolve(__dirname, '../../../../');

  it('1. CSP header in next.config.ts must NOT contain unsafe-eval and must include strict directives', () => {
    const nextConfigPath = path.join(rootDir, 'apps/web/next.config.ts');
    expect(fs.existsSync(nextConfigPath)).toBe(true);
    const content = fs.readFileSync(nextConfigPath, 'utf8');

    // CSP must not contain 'unsafe-eval'
    expect(content).not.toContain("'unsafe-eval'");

    // Must contain standard strict CSP directives
    expect(content).toContain("default-src 'self'");
    expect(content).toContain("frame-ancestors 'none'");
    expect(content).toContain("base-uri 'self'");
    expect(content).toContain("form-action 'self'");
  });

  it('2. Dockerfiles must install pnpm in runner stage and worker must mark @prisma/client external', () => {
    const webDockerPath = path.join(rootDir, 'apps/web/Dockerfile');
    const workerDockerPath = path.join(rootDir, 'apps/worker/Dockerfile');
    const workerTsupPath = path.join(rootDir, 'apps/worker/tsup.config.ts');

    expect(fs.existsSync(webDockerPath)).toBe(true);
    expect(fs.existsSync(workerDockerPath)).toBe(true);
    expect(fs.existsSync(workerTsupPath)).toBe(true);

    const webDocker = fs.readFileSync(webDockerPath, 'utf8');
    const workerDocker = fs.readFileSync(workerDockerPath, 'utf8');
    const workerTsup = fs.readFileSync(workerTsupPath, 'utf8');

    // Runner in web Dockerfile must have pnpm (either FROM base AS runner or RUN corepack/pnpm)
    const webRunnerHasPnpm =
      webDocker.includes('FROM base AS runner') ||
      (webDocker.includes('AS runner') && webDocker.includes('pnpm'));
    expect(webRunnerHasPnpm).toBe(true);

    // Worker Dockerfile must copy prisma engine/client and execute node dist/index.js or pnpm
    const workerRunnerValid =
      workerDocker.includes('FROM base AS runner') ||
      (workerDocker.includes('AS runner') && workerDocker.includes('node_modules'));
    expect(workerRunnerValid).toBe(true);

    // tsup config must mark @prisma/client and .prisma/client external
    expect(workerTsup).toContain("'@prisma/client'");
    expect(workerTsup).toContain("'.prisma/client'");
  });

  it('3. CI workflow must enforce prisma migrate diff --exit-code, pnpm audit, and Playwright E2E', () => {
    const ciPath = path.join(rootDir, '.github/workflows/ci.yml');
    expect(fs.existsSync(ciPath)).toBe(true);
    const ci = fs.readFileSync(ciPath, 'utf8');

    // Must have --exit-code on prisma migrate diff
    expect(ci).toContain('prisma migrate diff');
    expect(ci).toContain('--exit-code');

    // Must have pnpm audit --audit-level=high
    expect(ci).toContain('pnpm audit --audit-level=high');

    // Must have Playwright E2E execution on seeded stack
    expect(ci).toContain('pnpm db:seed');
    expect(ci).toContain('test:e2e');
  });

  it('4. Playwright E2E accessibility suite must sign in before scanning protected pages and match real headings', () => {
    const axeSpecPath = path.join(rootDir, 'apps/web/e2e/accessibility.spec.ts');
    const doseSpecPath = path.join(rootDir, 'apps/web/e2e/dose-flow.spec.ts');
    const careCircleSpecPath = path.join(rootDir, 'apps/web/e2e/care-circle-permissions.spec.ts');

    expect(fs.existsSync(axeSpecPath)).toBe(true);
    expect(fs.existsSync(doseSpecPath)).toBe(true);
    expect(fs.existsSync(careCircleSpecPath)).toBe(true);

    const axeSpec = fs.readFileSync(axeSpecPath, 'utf8');
    const doseSpec = fs.readFileSync(doseSpecPath, 'utf8');
    const careCircleSpec = fs.readFileSync(careCircleSpecPath, 'utf8');

    // Axe test must sign in before checking /senior and /dashboard
    expect(axeSpec).toContain('/api/auth/signin');
    expect(axeSpec).toMatch(/signInAsKamala|login/i);

    // Emergency card text must match real heading "EMERGENCY MEDICAL INFORMATION"
    expect(careCircleSpec).toContain('EMERGENCY MEDICAL INFORMATION');

    // Dose flow must sign in and verify dose action completion with real text
    expect(doseSpec).toMatch(/signInAsKamala|login/i);
    expect(doseSpec).toMatch(/marked as taken|Medicine recorded/i);
  });
});
