/** Slug kategori yang mencatat progres mata kuliah. */
export const COURSE_CATEGORY = 'belajar';

/** Pertemuan yang sudah lulus di luar catatan yang sedang diedit. Isian catatan itu sendiri sudah termasuk di totalnya. */
export const passedElsewhere = (course: { id: string; passed: number }, saved: { course: { id: string } | null; lessons_passed: number | null } | null) =>
  course.passed - (saved?.course?.id === course.id ? saved.lessons_passed ?? 0 : 0);
