import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CATEGORIES,
  getToolsByAudience,
  getToolsByCategory,
  resolveCategoryId,
  TOOLS,
} from './../data/toolsCatalog';
import { searchTools, sortTools } from './search';

test('catalog preserves all 65 unique tools matching toolRegistry with zero duplicates', () => {
  assert.equal(TOOLS.length, 65, `Expected 65 tools, found ${TOOLS.length}`);

  const catalogIds = TOOLS.map((tool) => tool.id);
  const uniqueIds = new Set(catalogIds);
  assert.equal(uniqueIds.size, TOOLS.length, 'Duplicate tool IDs found in TOOLS');

  const registryPath = path.resolve(process.cwd(), 'src/tools/toolRegistry.ts');
  const registrySource = fs.readFileSync(registryPath, 'utf8');
  const registryIds = [...registrySource.matchAll(/^\s*'([a-z0-9-]+)':\s*lazy\(/gm)].map(
    (match) => match[1]
  );

  assert.equal(
    registryIds.length,
    65,
    `Expected 65 entries in toolRegistry.ts, found ${registryIds.length}`
  );

  const registrySet = new Set(registryIds);
  for (const id of catalogIds) {
    assert.ok(registrySet.has(id), `Catalog tool '${id}' missing from toolRegistry.ts`);
  }
  for (const id of registryIds) {
    assert.ok(uniqueIds.has(id), `Registry tool '${id}' missing from toolsCatalog.ts`);
  }
});

test('all categories are non-empty and category counts sum to total tools', () => {
  assert.ok(CATEGORIES.length > 0);
  const categorySet = new Set(CATEGORIES.map((c) => c.id));

  let summedCount = 0;
  for (const cat of CATEGORIES) {
    const toolsInCat = getToolsByCategory(cat.id);
    assert.ok(toolsInCat.length > 0, `Category '${cat.id}' must not be empty`);
    summedCount += toolsInCat.length;
  }

  assert.equal(summedCount, TOOLS.length);
  for (const tool of TOOLS) {
    assert.ok(categorySet.has(tool.category), `Tool '${tool.id}' has unknown category '${tool.category}'`);
  }
});

test('legacy category aliases resolve gracefully to new category IDs', () => {
  assert.equal(resolveCategoryId('technology'), 'developer');
  assert.equal(resolveCategoryId('productivity'), 'daily-productivity');
  assert.equal(resolveCategoryId('daily'), 'daily-productivity');
  assert.equal(resolveCategoryId('language'), 'education');
  assert.equal(resolveCategoryId('accessibility'), 'text-writing');
  assert.equal(resolveCategoryId('health'), 'health');
  assert.equal(resolveCategoryId('non-existent'), undefined);
});

test('smart search handles user problem queries and Tamil terms', () => {
  const compressResults = searchTools('reduce image size');
  assert.equal(compressResults[0]?.id, 'image-compressor');

  const loanResults = searchTools('home loan monthly payment');
  assert.equal(loanResults[0]?.id, 'emi-calculator');

  const distanceResults = searchTools('how far is chennai distance');
  assert.equal(distanceResults[0]?.id, 'quick-place-distance');

  const surveyResults = searchTools('create survey poll');
  assert.equal(surveyResults[0]?.id, 'survey-creator');

  const periodResults = searchTools('period reminder');
  assert.equal(periodResults[0]?.id, 'period-tracker');

  const tamilResults = searchTools('மொழிபெயர்ப்பி');
  assert.ok(tamilResults.some((item) => item.id === 'multi-language-translator'));
});

test('sortTools sorts by real usage counts, recently added, and alphabetically', () => {
  const mostUsed = sortTools(TOOLS, 'most-used', {
    lang: 'en',
    usageCounts: { 'gst-calculator': 9, 'pdf-merger': 4 },
    recentTools: ['survey-creator'],
  });
  assert.equal(mostUsed[0]?.id, 'gst-calculator');
  assert.equal(mostUsed[1]?.id, 'pdf-merger');
  assert.equal(mostUsed[2]?.id, 'survey-creator');

  const recentAdded = sortTools(TOOLS, 'recently-added', {
    lang: 'en',
    usageCounts: {},
  });
  assert.equal(recentAdded[0]?.id, 'survey-creator');
  assert.equal(recentAdded[1]?.id, 'quick-place-distance');

  const alphaAsc = sortTools(TOOLS, 'alpha-asc', {
    lang: 'en',
    usageCounts: {},
  });
  assert.ok(
    alphaAsc[0].name.en.localeCompare(alphaAsc[1].name.en, 'en') <= 0
  );

  const alphaDesc = sortTools(TOOLS, 'alpha-desc', {
    lang: 'en',
    usageCounts: {},
  });
  assert.ok(
    alphaDesc[0].name.en.localeCompare(alphaDesc[1].name.en, 'en') >= 0
  );
});

test('gender audience separation cleanly isolates women, men, and general tools', () => {
  const womenTools = getToolsByAudience('women');
  const menTools = getToolsByAudience('men');
  const generalTools = getToolsByAudience('general');

  assert.equal(womenTools.length, 1);
  assert.equal(womenTools[0]?.id, 'period-tracker');
  assert.equal(menTools.length, 0);
  assert.equal(womenTools.length + menTools.length + generalTools.length, TOOLS.length);
});
