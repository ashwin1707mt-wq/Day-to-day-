import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  signInWithPopup,
  signOut,
} from '@/src/lib/firebase';
import {
  AnswerValue,
  SurveyDocument,
  SurveyResponseDocument,
  SurveyStatus,
} from '@/src/lib/surveyTypes';
import { generateResponseId, sanitizeSurveyPayload } from '@/src/lib/surveyEngine';

function tsToMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function docToSurvey(id: string, data: Record<string, unknown>): SurveyDocument {
  return {
    id,
    ownerId: String(data.ownerId || ''),
    ownerName: String(data.ownerName || 'EverydayHub Creator'),
    title: String(data.title || 'Untitled Survey'),
    description: String(data.description || ''),
    instructions: String(data.instructions || ''),
    welcomeMessage: String(data.welcomeMessage || ''),
    status: (data.status as SurveyStatus) || 'draft',
    theme: (data.theme as SurveyDocument['theme']) || {
      accent: 'ocean',
      style: 'gradient',
      buttonShape: 'rounded',
    },
    questions: Array.isArray(data.questions) ? (data.questions as SurveyDocument['questions']) : [],
    createdAtMs: tsToMillis(data.createdAt),
    updatedAtMs: tsToMillis(data.updatedAt),
    isPersisted: true,
  };
}

export async function signInCreatorWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutCreator() {
  return signOut(auth);
}

export async function listCreatorSurveys(ownerId: string): Promise<SurveyDocument[]> {
  const path = 'surveys';
  try {
    const q = query(collection(db, path), where('ownerId', '==', ownerId), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => docToSurvey(d.id, d.data() as Record<string, unknown>));
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSurveyById(surveyId: string): Promise<SurveyDocument | null> {
  const cleanId = surveyId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId) return null;
  const path = `surveys/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'surveys', cleanId));
    if (!snap.exists()) return null;
    return docToSurvey(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    // Non-existent or unreadable draft returns null if permission denied for public viewer
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes('permission') && !auth.currentUser) {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCreatorSurvey(
  survey: SurveyDocument,
  ownerId: string,
  ownerName: string,
  targetStatus?: SurveyStatus
): Promise<SurveyDocument> {
  const sanitized = sanitizeSurveyPayload(
    { ...survey, status: targetStatus ?? survey.status },
    ownerId,
    ownerName
  );
  const docPath = `surveys/${sanitized.id}`;
  const docRef = doc(db, 'surveys', sanitized.id);

  try {
    if (survey.isPersisted) {
      await updateDoc(docRef, {
        title: sanitized.title,
        description: sanitized.description,
        instructions: sanitized.instructions,
        welcomeMessage: sanitized.welcomeMessage,
        status: sanitized.status,
        theme: sanitized.theme,
        questions: sanitized.questions,
        ownerName: sanitized.ownerName,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const now = Date.now();
    return {
      ...sanitized,
      createdAtMs: survey.isPersisted ? survey.createdAtMs : now,
      updatedAtMs: now,
      isPersisted: true,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      survey.isPersisted ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function setSurveyStatus(
  surveyId: string,
  nextStatus: 'published' | 'closed'
): Promise<void> {
  const path = `surveys/${surveyId}`;
  try {
    await updateDoc(doc(db, 'surveys', surveyId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getSurveyResponseCount(surveyId: string): Promise<number> {
  const path = `surveys/${surveyId}/responses`;
  try {
    const snap = await getCountFromServer(collection(db, 'surveys', surveyId, 'responses'));
    return snap.data().count;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listSurveyResponses(
  surveyId: string
): Promise<SurveyResponseDocument[]> {
  const path = `surveys/${surveyId}/responses`;
  try {
    const q = query(
      collection(db, 'surveys', surveyId, 'responses'),
      orderBy('submittedAt', 'desc'),
      limit(250)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        surveyId: String(data.surveyId || surveyId),
        answers: (data.answers as Record<string, AnswerValue>) || {},
        respondentLabel: String(data.respondentLabel || ''),
        completionSeconds: Number(data.completionSeconds || 0),
        submittedAtMs: tsToMillis(data.submittedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteSingleSurveyResponse(
  surveyId: string,
  responseId: string
): Promise<void> {
  const path = `surveys/${surveyId}/responses/${responseId}`;
  try {
    await deleteDoc(doc(db, 'surveys', surveyId, 'responses', responseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteSurveyAndResponses(surveyId: string): Promise<void> {
  const path = `surveys/${surveyId}`;
  try {
    // Delete responses in bounded batches first
    const respSnap = await getDocs(
      query(collection(db, 'surveys', surveyId, 'responses'), limit(250))
    );
    if (!respSnap.empty) {
      const batch = writeBatch(db);
      respSnap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await deleteDoc(doc(db, 'surveys', surveyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitPublicSurveyResponse(
  surveyId: string,
  answers: Record<string, AnswerValue>,
  respondentLabel: string,
  completionSeconds: number
): Promise<string> {
  const responseId = generateResponseId();
  const path = `surveys/${surveyId}/responses/${responseId}`;
  try {
    await setDoc(doc(db, 'surveys', surveyId, 'responses', responseId), {
      id: responseId,
      surveyId,
      answers,
      respondentLabel,
      completionSeconds: Math.max(0, Math.min(86400, Math.round(completionSeconds))),
      submittedAt: serverTimestamp(),
    });
    return responseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
