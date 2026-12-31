-- 1. Snowsight: load commits.csv into a table named COMMITS (committed_at as TIMESTAMP_TZ).
-- The CSV header loaded as a data row, so the table was rebuilt once:
CREATE OR REPLACE TABLE WRAP.PUBLIC.COMMITS AS
SELECT TO_TIMESTAMP_TZ(C1) AS committed_at, C2 AS repo, C3 AS message
FROM WRAP.PUBLIC.COMMITS
WHERE C1 <> 'committed_at';

-- 2. Run this query, copy the single result cell.
-- 3. In snow.js write:  const SNOW=<paste>;
WITH d AS (SELECT DISTINCT TO_DATE(committed_at) AS day FROM WRAP.PUBLIC.COMMITS),
     g AS (SELECT day, DATEADD(day, -ROW_NUMBER() OVER (ORDER BY day), day) AS grp FROM d),
     s AS (SELECT COUNT(*) AS len FROM g GROUP BY grp),
     w AS (SELECT DAYNAME(committed_at) AS wd FROM WRAP.PUBLIC.COMMITS GROUP BY wd ORDER BY COUNT(*) DESC LIMIT 1),
     r AS (SELECT repo FROM WRAP.PUBLIC.COMMITS GROUP BY repo ORDER BY COUNT(DISTINCT TO_DATE(committed_at)) DESC LIMIT 1)
SELECT OBJECT_CONSTRUCT(
  'streak', (SELECT MAX(len) FROM s),
  'weekday', (SELECT wd FROM w),
  'repo', (SELECT repo FROM r),
  'late', (SELECT ROUND(100 * COUNT_IF(HOUR(committed_at) >= 22 OR HOUR(committed_at) < 4) / COUNT(*)) FROM WRAP.PUBLIC.COMMITS)
) AS snow;
