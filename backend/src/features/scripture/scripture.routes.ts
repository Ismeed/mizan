import { Router, Request, Response, NextFunction } from 'express';
import { scriptureService } from './scripture.service';

export const scriptureRouter = Router();

scriptureRouter.get('/quran/chapters', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const chapters = await scriptureService.getQuranChapters();
    res.json({ success: true, data: { chapters } });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/quran/pages/:pageNumber', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pageNumber = Number(req.params.pageNumber);
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 604) {
      return res.status(400).json({ success: false, message: 'Mushaf page number must be between 1 and 604' });
    }
    const translationId = Number(req.query.translationId) || 20;
    const page = await scriptureService.getQuranMushafPage(pageNumber, translationId);
    res.json({ success: true, data: page });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/quran/chapters/:chapterNumber/verses', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const chapterNumber = Number(req.params.chapterNumber);
    if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > 114) {
      return res.status(400).json({ success: false, message: 'Chapter number must be between 1 and 114' });
    }
    const page = Number(req.query.page) || 1;
    const perPage = Number(req.query.perPage) || 50;
    const translationId = Number(req.query.translationId) || 20;

    const result = await scriptureService.getQuranChapterVerses(chapterNumber, {
      page,
      perPage,
      translationId,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/hadith/collections', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const editions = await scriptureService.getHadithEditions();
    res.json({ success: true, data: { editions } });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/hadith/:book/chapters', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await scriptureService.getHadithBookChapters(req.params.book);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/hadith/:book/sections/:section', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const section = Number(req.params.section);
    if (!Number.isInteger(section) || section < 0) {
      return res.status(400).json({ success: false, message: 'Invalid section number' });
    }
    const result = await scriptureService.getHadithSection(req.params.book, section);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/hadith/:book/:hadithNumber', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hadithNumber = Number(req.params.hadithNumber);
    if (!Number.isInteger(hadithNumber) || hadithNumber < 1) {
      return res.status(400).json({ success: false, message: 'Invalid hadith number' });
    }
    const result = await scriptureService.getHadithByNumber(req.params.book, hadithNumber);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

scriptureRouter.get('/adhkar', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await scriptureService.getAdhkarCategories();
    res.json({ success: true, data: { categories } });
  } catch (err) {
    next(err);
  }
});
