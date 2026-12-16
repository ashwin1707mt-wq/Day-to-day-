import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareableSurveyUrl,
  buildSurveyResponsesCsv,
  createEmptySurveyDraft,
  createQuestionTemplate,
  duplicateQuestion,
  reorderQuestions,
  sanitizeSurveyPayload,
  summarizeQuestionResponses,
  validateRespondentSubmission,
  validateSurveyDraft,
} from './surveyEngine';
import { QuestionType, SURVEY_LIMITS, SurveyResponseDocument } from './surveyTypes';

describe('Survey Creator Engine', () => {
  it('supports all 8 question types cleanly', () => {
    const types: QuestionType[] = [
      'multiple-choice',
      'checkboxes',
      'dropdown',
      'short-answer',
      'long-answer',
      'rating-scale',
      'linear-scale',
      'date',
    ];
    for (const qt of types) {
      const q = createQuestionTemplate(qt, 'en');
      assert.equal(q.type, qt);
      assert.ok(q.id.startsWith('q_'));
      assert.ok(q.title.length > 0);
    }
  });

  it('reorders and duplicates questions without exceeding application limits', () => {
    const draft = createEmptySurveyDraft('user1', 'Creator', 'en');
    const firstId = draft.questions[0].id;
    const secondId = draft.questions[1].id;

    const reordered = reorderQuestions(draft.questions, 0, 1);
    assert.equal(reordered[0].id, secondId);
    assert.equal(reordered[1].id, firstId);

    const duplicated = duplicateQuestion(reordered, 0);
    assert.equal(duplicated.length, 3);
    assert.notEqual(duplicated[0].id, duplicated[1].id);
    assert.ok(duplicated[1].title.includes('(Copy)'));
  });

  it('clamps oversized strings and enforces blueprint bounds in sanitizeSurveyPayload', () => {
    const draft = createEmptySurveyDraft('user1', 'Creator', 'en');
    draft.title = 'A'.repeat(350);
    draft.description = 'B'.repeat(2000);
    const sanitized = sanitizeSurveyPayload(draft, 'owner_xyz', 'Host');

    assert.equal(sanitized.title.length, SURVEY_LIMITS.MAX_TITLE_LEN);
    assert.equal(sanitized.description.length, SURVEY_LIMITS.MAX_DESC_LEN);
    assert.equal(sanitized.ownerId, 'owner_xyz');
  });

  it('validates draft requirements and respondent answers accurately', () => {
    const draft = createEmptySurveyDraft('u1', 'Test', 'en');
    draft.title = '';
    const badDraft = validateSurveyDraft(draft, 'en');
    assert.equal(badDraft.valid, false);

    draft.title = 'Event Feedback';
    draft.questions = [
      { ...createQuestionTemplate('multiple-choice', 'en'), id: 'q1', required: true },
      { ...createQuestionTemplate('checkboxes', 'en'), id: 'q2', required: true },
      { ...createQuestionTemplate('date', 'en'), id: 'q3', required: true },
      { ...createQuestionTemplate('short-answer', 'en'), id: 'q4', required: false },
    ];

    const missingSubmit = validateRespondentSubmission(draft.questions, {}, '', 'en');
    assert.equal(missingSubmit.valid, false);
    assert.ok(missingSubmit.errors.q1);
    assert.ok(missingSubmit.errors.q2);
    assert.ok(missingSubmit.errors.q3);
    assert.equal(missingSubmit.errors.q4, undefined);

    const okSubmit = validateRespondentSubmission(
      draft.questions,
      {
        q1: 'Option 1',
        q2: ['Choice A', 'Choice B'],
        q3: '2026-12-15',
      },
      'Priya',
      'en'
    );
    assert.equal(okSubmit.valid, true);
    assert.equal(okSubmit.cleanLabel, 'Priya');
  });

  it('summarizes real responses and generates safe Tamil-compatible CSV and share URL', () => {
    const draft = createEmptySurveyDraft('u1', 'Creator', 'ta');
    draft.id = 'srv_demo_123';
    draft.questions = [
      { ...createQuestionTemplate('multiple-choice', 'en'), id: 'q_mc', title: 'Choice', options: ['Yes', 'No'], required: true },
      { ...createQuestionTemplate('rating-scale', 'en'), id: 'q_rate', title: 'Rating', scaleMin: 1, scaleMax: 5, required: true },
    ];

    const responses: SurveyResponseDocument[] = [
      {
        id: 'r1',
        surveyId: 'srv_demo_123',
        answers: { q_mc: 'Yes', q_rate: 5 },
        respondentLabel: 'கார்த்திக்',
        completionSeconds: 42,
        submittedAtMs: Date.UTC(2026, 11, 15, 10, 0, 0),
      },
      {
        id: 'r2',
        surveyId: 'srv_demo_123',
        answers: { q_mc: 'No', q_rate: 3 },
        respondentLabel: '=CMD()',
        completionSeconds: 30,
        submittedAtMs: Date.UTC(2026, 11, 15, 11, 0, 0),
      },
    ];

    const mcSum = summarizeQuestionResponses(draft.questions[0], responses);
    assert.equal(mcSum.answeredCount, 2);
    assert.equal(mcSum.optionCounts.Yes, 1);
    assert.equal(mcSum.optionCounts.No, 1);

    const rateSum = summarizeQuestionResponses(draft.questions[1], responses);
    assert.equal(rateSum.averageScore, 4);

    const csv = buildSurveyResponsesCsv(draft, responses, 'ta');
    assert.ok(csv.startsWith('\uFEFF'));
    assert.ok(csv.includes('கார்த்திக்'));
    assert.ok(csv.includes("'=CMD()")); // Formula injection neutralized

    const shareUrl = buildShareableSurveyUrl('srv_demo_123', 'https://example.com/#tools');
    assert.equal(shareUrl, 'https://example.com/#survey/srv_demo_123');
  });
});
