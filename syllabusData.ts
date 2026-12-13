import {AlpSyllabusItem, UnitOverview} from '../types/mathApp';
import alpSyllabusJson from './alpSyllabus.json';

export const UNIT_OVERVIEWS: UnitOverview[] = [
  {
    unit: 4,
    title: 'Functions and Graphs',
    shortTitle: 'Unit 4 · Functions & Graphs',
    retainedSectionsSummary: 'Sections 4.1 to 4.4',
    retainedExercisesSummary: 'Exercise 4.1 (Complete), Exercise 4.2 (Complete)',
    retainedReviewSummary: 'Review Exercise 4: Questions 1 to 8',
    excludedSummary: 'Sections 4.5–4.6 (Examples 15–18), Exercise 4.3, Review Exercise 4 (Q9–Q11)',
    biseFocusNote:
      'Verify function mappings, find domain and range restrictions, evaluate f(x), inspect standard graphs, and derive inverse functions.',
  },
  {
    unit: 5,
    title: 'Algebraic Fractions',
    shortTitle: 'Unit 5 · Algebraic Fractions',
    retainedSectionsSummary: 'Sections 5.1, 5.2, and Section 5.3 (Type i / retained reducible forms)',
    retainedExercisesSummary: 'Exercises 5.1, 5.2, 5.3 (Complete) & Exercise 5.4 Q1 (i–iii)',
    retainedReviewSummary: 'Review Exercise 5: Q1 (i–vi), Q2, Q3, Q4 (i, ii)',
    excludedSummary:
      'Section 5.3 Types (ii)–(iv) (Examples 11–13), Ex 5.4 Q1 (iv–xii), Section 5.4 Real World Problems, Ex 5.5, Review Ex 5 (Q1 vii–viii, Q4 iii–vii, Q5–Q7)',
    biseFocusNote:
      'Factor polynomials to reduce rational fractions, apply LCD operations, and solve biquadratic Type (i) equations via y = x² substitution.',
  },
  {
    unit: 6,
    title: 'Vectors in Plane',
    shortTitle: 'Unit 6 · Vectors in Plane',
    retainedSectionsSummary: 'Sections 6.1 to 6.5',
    retainedExercisesSummary: 'Exercise 6.1 (Complete), Exercise 6.2 (Complete)',
    retainedReviewSummary: 'Review Exercise 6: Questions 1 (i–vi), 2, 3, 4, and 5',
    excludedSummary:
      'Sections 6.6–6.7 (Examples 9–13), Exercise 6.3, Review Exercise 6 (Q1 vii, Q6–Q10)',
    biseFocusNote:
      'Master position vectors, component form xi + yj, magnitude, vector addition/subtraction, scalar multiplication, and unit vectors.',
  },
];

export const ALP_SYLLABUS_ITEMS: AlpSyllabusItem[] = alpSyllabusJson as AlpSyllabusItem[];
