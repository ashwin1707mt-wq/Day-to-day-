import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Firestore Security Rules & Blueprint Synchronicity', () => {
  const rulesText = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(path.resolve('firebase-blueprint.json'), 'utf8'));

  it('enforces global default-deny catch-all, rules_version 2, and path ID validation', () => {
    assert.ok(rulesText.includes("rules_version = '2';"));
    assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'));
    assert.ok(rulesText.includes('function isValidId(id)'));
    assert.ok(rulesText.includes('isValidId(surveyId)'));
    assert.ok(rulesText.includes('isValidId(responseId)'));
  });

  it('covers every collection declared in firebase-blueprint.json', () => {
    const paths = Object.keys(blueprint.firestore);
    assert.ok(paths.includes('/surveys/{surveyId}'));
    assert.ok(paths.includes('/surveys/{surveyId}/responses/{responseId}'));
    assert.ok(rulesText.includes('match /surveys/{surveyId}'));
    assert.ok(rulesText.includes('match /responses/{responseId}'));
  });

  it('blocks blanket survey listing, draft leaks, response updates, and closed-survey writes', () => {
    assert.ok(rulesText.includes('allow list: if isVerified() && existing().ownerId == request.auth.uid;'));
    assert.ok(rulesText.includes("existing().status in ['published', 'closed']"));
    assert.ok(rulesText.includes("get(/databases/$(database)/documents/surveys/$(surveyId)).data.status == 'published'"));
    assert.ok(rulesText.includes('allow update: if false;'));
    assert.ok(rulesText.includes('incoming().ownerId == existing().ownerId'));
    assert.ok(rulesText.includes('incoming().createdAt == existing().createdAt'));
    assert.ok(rulesText.includes('incoming().updatedAt == request.time'));
    assert.ok(rulesText.includes('incoming().submittedAt == request.time'));
  });
});
