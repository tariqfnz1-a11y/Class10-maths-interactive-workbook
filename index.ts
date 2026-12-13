import {ChapterWorkbook, UnitId} from '../../types/mathApp';
import chapter4Json from './chapter4.json';
import chapter5Json from './chapter5.json';
import chapter6Json from './chapter6.json';

export const CHAPTER_WORKBOOKS: Record<UnitId, ChapterWorkbook> = {
  4: chapter4Json as ChapterWorkbook,
  5: chapter5Json as ChapterWorkbook,
  6: chapter6Json as ChapterWorkbook,
};
